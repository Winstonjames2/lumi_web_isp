import { NextRequest, NextResponse } from "next/server";
import { publicInsights, publicManuals, publicProducts } from "@/lib/supabase/catalogue";
import { adminApi, currentUser, customerApi } from "@/lib/supabase/portal";
import { failure, databaseFailure, json, pick, type Fields } from "@/lib/supabase/responses";
import { publicDatabase, sessionDatabase, type Database } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const configurationMessage = "Connect a Supabase project to use sign-in, requests and administration.";
const string = (value: unknown) => typeof value === "string" ? value : "";

function isLocalHostname(hostname: string) {
  const host = hostname.toLowerCase();
  return (
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host === "127.0.0.1" ||
    host === "[::1]" ||
    host === "::1"
  );
}

function parseOriginUrl(rawOrigin: string | null): URL | null {
  if (!rawOrigin) return null;
  try {
    const parsed = new URL(rawOrigin);
    if (parsed.username || parsed.password) return null;
    return parsed.protocol === "http:" || parsed.protocol === "https:" ? parsed : null;
  } catch {
    return null;
  }
}

function isLocalOrigin(rawOrigin: string | null) {
  const parsed = parseOriginUrl(rawOrigin);
  return parsed ? isLocalHostname(parsed.hostname) : false;
}

function serverLocalOrigin(request: NextRequest): string | null {
  const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
  const hostHeader = forwardedHost || request.headers.get("host")?.split(",")[0]?.trim();
  if (hostHeader) {
    const forwardedProto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
    const protocol = forwardedProto === "https" || (!forwardedProto && request.nextUrl.protocol === "https:")
      ? "https:"
      : "http:";
    const hostUrl = parseOriginUrl(`${protocol}//${hostHeader}`);
    if (hostUrl) {
      return isLocalHostname(hostUrl.hostname) ? hostUrl.origin : null;
    }
  }
  return isLocalHostname(request.nextUrl.hostname) ? request.nextUrl.origin : null;
}

function appOrigin(request: NextRequest) {
  return (
    serverLocalOrigin(request) ??
    parseOriginUrl(process.env.LUMI_SITE_URL ?? null)?.origin ??
    request.nextUrl.origin
  );
}

function isOriginAllowed(request: NextRequest, expectedOrigin: string) {
  const requestOrigin = request.headers.get("origin");
  if (isLocalOrigin(requestOrigin)) return true;
  if (!requestOrigin && serverLocalOrigin(request) && request.headers.get("sec-fetch-site") !== "cross-site") {
    return true;
  }
  return requestOrigin === expectedOrigin;
}

async function authApi(db: Database, request: NextRequest, action: string, fields: Fields, origin: string) {
  const locale = fields.locale === "mm" || request.nextUrl.searchParams.get("locale") === "mm" ? "mm" : "en";
  const callback = new URL("/api/auth/callback", origin);
  callback.searchParams.set("locale", locale);
  if (request.method === "GET") {
    if (action === "callback") {
      const recovery = request.nextUrl.searchParams.get("flow") === "recovery";
      const code = request.nextUrl.searchParams.get("code");
      const { error } = code ? await db.auth.exchangeCodeForSession(code) : { error: true };
      const target = error ? "/login?auth=link-invalid" : recovery ? "/reset-password?recovery=1" : "/portal";
      return NextResponse.redirect(new URL("/" + locale + target, origin), 303);
    }
    const user = await currentUser(db);
    if (action === "session") return json({ authenticated: Boolean(user), role: user?.role, displayName: user?.name });
    if (action === "me") return user ? json(user) : failure("Sign in to Lumi.", 401);
  }
  if (request.method !== "POST") return failure("Page not found.", 404);
  const email = string(fields.email).trim();
  const password = string(fields.password);
  if (action === "logout") {
    await db.auth.signOut({ scope: "local" });
    return json({ ok: true });
  }
  if (action === "register") {
    const name = string(fields.name).trim();
    const company = string(fields.company_name).trim();
    const phone = string(fields.phone).trim();
    if (!name || name.length > 120 || !company || company.length > 180 || phone.length > 40 || password.length < 8 || password.length > 72) {
      return failure("Enter your name, company and a password of 8 to 72 characters.", 400);
    }
    const result = await db.auth.signUp({
      email, password,
      options: { data: { name, company_name: company, phone } },
    });
    if (result.error) return failure("Unable to register. Check your email and password or try signing in.", 400);
    if (!result.data.session) return failure("Registration is currently unavailable.", 503);
    const user = await currentUser(db);
    return user ? json({ user }, 201) : failure("Profile creation is unavailable. Check the Supabase migration.", 502);
  }
  if (action === "login") {
    const result = await db.auth.signInWithPassword({ email, password });
    if (result.error) {
      return failure(result.error.code === "invalid_credentials"
        ? "Incorrect email or password."
        : "Unable to sign in. Try again.", 401);
    }
    const user = await currentUser(db);
    if (!user) {
      await db.auth.signOut({ scope: "local" });
      return failure("This Lumi account is unavailable.", 403);
    }
    return json({ user });
  }
  if (action === "forgot-password") {
    callback.searchParams.set("flow", "recovery");
    const result = await db.auth.resetPasswordForEmail(email, { redirectTo: callback.href });
    return result.error ? failure("Unable to request recovery. Check the address or try again later.", 400) : json({ ok: true });
  }
  if (action === "reset-password") {
    const nextPassword = string(fields.new_password);
    if (nextPassword.length < 8 || nextPassword.length > 72) return failure("Use 8 to 72 characters.", 400);
    if (!await currentUser(db)) return failure("Open a valid recovery link before resetting the password.", 401);
    const result = await db.auth.updateUser({ password: nextPassword });
    if (result.error) return failure("Unable to update the password.", 400);
    await db.auth.signOut({ scope: "local" });
    return json({ ok: true });
  }
  return failure("Page not found.", 404);
}

async function handle(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  const { path } = await context.params;
  const [area, action, ...rest] = path;
  const method = request.method;
  try {
    const origin = appOrigin(request);
    if (method !== "GET" && !isOriginAllowed(request, origin)) {
      return failure("Request origin was rejected.", 403);
    }
    let fields: Fields = {};
    if (method === "POST" || method === "PATCH") {
      const body = await request.text();
      if (body.length > 250_000) return failure("The request is too large.", 413);
      let value: unknown;
      try { value = body ? JSON.parse(body) : {}; }
      catch { return failure("Invalid JSON request.", 400); }
      if (value === null || typeof value !== "object" || Array.isArray(value)) return failure("Invalid request fields.", 400);
      fields = value as Fields;
    }
    if (area === "public" && rest.length === 0) {
      if (action === "products" && method === "GET") return json(publicDatabase() ? await publicProducts() : []);
      if (action === "content" && method === "GET") {
        const collection = request.nextUrl.searchParams.get("kind");
        const search = request.nextUrl.searchParams.get("q") ?? "";
        if (collection === "manual") return json(await publicManuals(search));
        if (collection === "insight" || collection === "article") return json(await publicInsights(search));
        const [manuals, insights] = await Promise.all([publicManuals(search), publicInsights(search)]);
        return json([...manuals, ...insights].sort((a, b) =>
          (b.published_at ?? "").localeCompare(a.published_at ?? ""),
        ));
      }
      if (action === "inquiries" && method === "POST") {
        const db = publicDatabase();
        if (!db) return failure(configurationMessage, 503);
        const result = await db.from("inquiries").insert(pick(fields, ["name", "email", "company", "subject", "message"]));
        return result.error ? databaseFailure(result.error) : json({ received: true }, 201);
      }
    }
    const remember = area === "auth" && action === "login" && method === "POST"
      ? fields.rememberMe === true
      : undefined;
    const db = await sessionDatabase(remember);
    if (!db) {
      if (area === "auth" && action === "session") return json({ authenticated: false });
      return failure(configurationMessage, 503);
    }
    if (area === "auth" && rest.length === 0) return await authApi(db, request, action, fields, origin);
    if (area === "customer" || area === "admin") {
      const user = await currentUser(db);
      if (!user) return failure("Sign in to Lumi.", 401);
      const role = area === "admin" ? "admin" : "customer";
      if (user.role !== role) return failure("You don't have access to this workspace.", 403);
      return area === "admin"
        ? await adminApi(db, user, method, path.slice(1), fields)
        : await customerApi(db, user, method, path.slice(1), fields, origin);
    }
    return failure("Page not found.", 404);
  } catch {
    return failure("Lumi could not connect to Supabase. Check the project URL and publishable key.", 502);
  }
}

export const GET = handle;
export const POST = handle;
export const PATCH = handle;
export const DELETE = handle;

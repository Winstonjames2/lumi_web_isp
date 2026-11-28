import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

export function supabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  return url && key ? { url, key } : null;
}

const uncachedFetch: typeof fetch = (input, init) =>
  fetch(input, { ...init, cache: "no-store" });

export function publicDatabase() {
  const config = supabaseConfig();
  if (!config) return null;
  return createClient(config.url, config.key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
    global: { fetch: uncachedFetch },
  });
}

// Authenticated calls run in Route Handlers, where Next.js can write rotated cookies.
export async function sessionDatabase(rememberMe?: boolean) {
  const config = supabaseConfig();
  if (!config) return null;
  const jar = await cookies();
  const preference = "lumi_supabase_remember";
  if (rememberMe !== undefined) {
    jar.set(preference, rememberMe ? "yes" : "no", {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      ...(rememberMe ? { maxAge: 30 * 86400 } : {}),
    });
  }
  const persistent = jar.get(preference)?.value !== "no";
  return createServerClient(config.url, config.key, {
    cookieOptions: { httpOnly: true, sameSite: "lax" },
    cookies: {
      getAll: () => jar.getAll(),
      setAll: (updates) => {
        updates.forEach(({ name, value, options }) => {
          const cookieOptions = { ...options };
          if (!persistent && value) delete cookieOptions.maxAge;
          jar.set(name, value, cookieOptions);
        });
      },
    },
    global: { fetch: uncachedFetch },
  });
}

export type Database = NonNullable<Awaited<ReturnType<typeof sessionDatabase>>>;

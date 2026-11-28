import { zipSync, strToU8 } from "fflate";
import { productsFrom } from "./catalogue";
import { adminEditorial } from "./editorial";
import { databaseFailure, failure, json, pick, type Fields } from "./responses";
import type { Database } from "./server";
import { translationRows } from "./translation-rows";
import { companyProfileLimits, ticketStatuses, type User } from "@/lib/academic-api";

const editorProductColumns = "*,product_translations(*),plans(*)";
const productTranslationFields = ["tagline", "summary", "description"] as const;
const catalog = {
  products: {
    table: "products",
    fields: ["name", "slug", "category", "is_active"],
  },
  plans: {
    table: "plans",
    fields: [
      "product",
      "name",
      "price",
      "billing_cycle",
      "is_active",
    ],
  },
  instances: {
    table: "instances",
    fields: ["product", "name", "code", "description", "is_active", "server_url"],
  },
  subscriptions: {
    table: "subscriptions",
    fields: [
      "customer",
      "plan",
      "instance",
      "status",
      "start_date",
      "end_date",
    ],
  },
  inquiries: { table: "inquiries", fields: ["status"] },
};

const ticketColumns = "id,subject,message,status,created_at";

function respond(
  result: { data: unknown; error: { code: string; message: string } | null },
  status = 200,
) {
  return result.error
    ? databaseFailure(result.error)
    : json(result.data, status);
}

function subscriptionMutation(result: Parameters<typeof respond>[0], status = 200) {
  if (result.error?.code === "22023") return failure(result.error.message, 400);
  if (result.error?.code === "23505") return failure(result.error.message, 409);
  return respond(result, status);
}

function productEditorRecord(db: Database, id: number) {
  return db.from("products").select(editorProductColumns).eq("id", id)
    .order("id", { referencedTable: "plans" })
    .order("language", { referencedTable: "product_translations" })
    .single();
}

export async function currentUser(db: Database): Promise<User | null> {
  const { data, error } = await db.auth.getUser();
  if (error || !data.user) return null;
  const profile = await db
    .from("profiles")
    .select("*")
    .eq("id", data.user.id)
    .maybeSingle();
  if (!profile.data?.is_active) return null;
  const account = profile.data as User;
  return account.role === "admin"
    ? { ...account, email: data.user.email ?? "" }
    : account;
}

function recordId(raw: string | undefined) {
  return raw && /^[1-9]\d{0,9}$/.test(raw) && Number(raw) <= 2147483647
    ? Number(raw)
    : null;
}

function fieldId(value: unknown) {
  return typeof value === "number" ? recordId(String(value)) : null;
}

async function supportApi(db: Database, user: User, method: string, path: string[], fields: Fields) {
  const [, rawId, action, extra] = path;
  const id = recordId(rawId);
  if (extra || (rawId && !id)) return failure("Record not found.", 404);
  const tickets = db.from("support_tickets");

  if (method === "GET" && !rawId) {
    if (user.role === "customer") {
      return respond(await tickets.select(ticketColumns).order("id", { ascending: false }));
    }
    const result = await tickets.select(`${ticketColumns},customer_record:profiles!customer(company_name)`)
      .order("id", { ascending: false });
    if (result.error) return databaseFailure(result.error);
    return json(result.data.map(({ customer_record, ...ticket }) => ({
      ...ticket, customer_name: (customer_record as { company_name?: string } | null)?.company_name,
    })));
  }
  if (method === "POST" && !rawId && user.role === "customer") {
    const subject = typeof fields.subject === "string" ? fields.subject.trim() : "";
    const message = typeof fields.message === "string" ? fields.message.trim() : "";
    if (!subject || subject.length > 180 || !message || message.length > 5000)
      return failure("Enter a subject and message for your ticket.", 400);
    return respond(await tickets.insert({ customer: user.id, subject, message }).select(ticketColumns).single(), 201);
  }
  if (method === "GET" && id && !action) {
    return respond(await tickets.select(`${ticketColumns},support_ticket_messages(id,author_role,body,created_at)`)
      .eq("id", id).order("id", { referencedTable: "support_ticket_messages" }).single());
  }
  if (method === "POST" && id && action === "messages") {
    const body = typeof fields.body === "string" ? fields.body.trim() : "";
    if (!body || body.length > 5000) return failure("Enter a reply between 1 and 5000 characters.", 400);
    const result = await db.rpc("lumi_post_ticket_message", { p_ticket: id, p_body: body });
    if (result.error?.code === "55000") return failure(result.error.message, 409);
    return respond(result, 201);
  }
  if (method === "PATCH" && id && !action && user.role === "admin") {
    const status = ticketStatuses.find(value => value === fields.status);
    if (!status) return failure("Choose a support ticket status.", 400);
    return respond(await tickets.update({ status }).eq("id", id).select("id,status").single());
  }
  return failure("Page not found.", 404);
}

async function service(
  db: Database,
  id: number,
  action: string,
  siteOrigin: string,
) {
  const result = await db.rpc("lumi_service", { p_id: id, p_action: action });
  if (result.error) return databaseFailure(result.error);
  if (action === "launch" || action === "open") {
    const url = new URL(`/en/portal/instances#service-${id}`, siteOrigin);
    return action === "launch" ? json({ url: url.href }) : Response.redirect(url, 303);
  }
  const row = pick(result.data as Fields, ["product", "slug", "plan", "instance", "start_date", "end_date"]);
  const slug = String(row.slug);
  const filename =
    action === "export"
      ? "lumi-subscription.json"
      : "lumi-" + slug + "-access.zip";
  const responseHeaders = {
    "Cache-Control": "private, no-store",
    "Content-Disposition": 'attachment; filename="' + filename + '"',
  };
  if (action === "export")
    return new Response(JSON.stringify(row, null, 2), {
      headers: { ...responseHeaders, "Content-Type": "application/json" },
    });
  const zip = zipSync({
    "README.txt": strToU8(
      "Lumi ERP service bundle\nSample access guide, not an ERP installer.\nReview your assignment under My ERP services in the Lumi customer portal. Contact Lumi support for help with access.\n",
    ),
    "service.json": strToU8(
      JSON.stringify(
        { product: row.product, plan: row.plan, instance: row.instance, sample_bundle: true },
        null,
        2,
      ),
    ),
  });
  return new Response(Uint8Array.from(zip).buffer, {
    headers: { ...responseHeaders, "Content-Type": "application/zip" },
  });
}

export async function customerApi(
  db: Database,
  user: User,
  method: string,
  path: string[],
  fields: Fields,
  origin: string,
) {
  const [area, rawId, action] = path;
  if (area === "tickets") return supportApi(db, user, method, path, fields);
  if (
    method === "GET" &&
    rawId &&
    (area === "downloads" || (area === "erp" && action === "launch"))
  ) {
    const access = await db
      .rpc("lumi_subscriptions")
      .eq("product_slug", rawId)
      .eq("can_access", true)
      .limit(1)
      .maybeSingle();
    if (access.error) return databaseFailure(access.error);
    const subscription = access.data as { id: number } | null;
    if (!subscription)
      return failure("An active subscription is required.", 403);
    return service(
      db,
      subscription.id,
      area === "downloads" ? "bundle" : "open",
      origin,
    );
  }
  const id = recordId(rawId);
  if (rawId && !id) return failure("Record not found.", 404);

  if (area === "profile" && !rawId) {
    if (method === "GET") return json(user);
    if (method === "PATCH") {
      const details = pick(fields, Object.keys(companyProfileLimits));
      for (const [key, limit] of Object.entries(companyProfileLimits)) {
        const value = details[key];
        if (key in details && (typeof value !== "string" || value.trim().length > limit))
          return failure("Check the submitted company details.", 400);
      }
      const result = await db.rpc("lumi_update_profile", {
        p_name: fields.name,
        p_company: fields.company_name,
        p_phone: fields.phone ?? "",
        ...(Object.keys(details).length ? { p_details: details } : {}),
      });
      if (result.error) return databaseFailure(result.error);
      return respond(
        await db.from("profiles").select("*").eq("id", user.id).single(),
      );
    }
  }
  if (area === "requests" && !rawId) {
    if (method === "GET") return respond(await db.rpc("lumi_requests"));
    if (method === "POST") {
      if ("subscription" in fields) {
        const subscription = fieldId(fields.subscription);
        const plan = fieldId(fields.plan);
        const expectedPlan = fieldId(fields.expected_plan);
        const message = fields.message ?? "";
        if (!subscription || !plan || !expectedPlan || typeof message !== "string" || message.length > 2000)
          return failure("Choose an eligible subscription and plan.", 400);
        return subscriptionMutation(await db.rpc("lumi_submit_plan_change", {
          p_subscription: subscription, p_expected_plan: expectedPlan, p_plan: plan, p_message: message,
        }), 201);
      }
      return subscriptionMutation(
        await db.rpc("lumi_submit_request", {
          p_plan: fields.plan,
          p_message: fields.message ?? "",
        }),
        201,
      );
    }
  }
  if (area === "subscriptions") {
    if (method === "GET" && !rawId)
      return respond(await db.rpc("lumi_subscriptions"));
    if (id && method === "GET" && !action)
      return respond(await db.rpc("lumi_subscriptions").eq("id", id).single());
    if (id && method === "PATCH" && action === "settings") {
      if (typeof fields.workspace_label !== "string" || fields.workspace_label.trim().length > 80)
        return failure("Enter a workspace name of 80 characters or fewer.", 400);
      return respond(await db.rpc("lumi_update_workspace_label", {
        p_id: id,
        p_label: fields.workspace_label,
      }));
    }
    if (id && method === "PATCH" && action === "term") {
      if ("plan" in fields) return failure("Submit plan changes through checkout for administrator approval.", 400);
      const expectedPlan = fieldId(fields.expected_plan);
      const expectedEnd = fields.expected_end_date;
      const months = fieldId(fields.months);
      if (!expectedPlan || typeof expectedEnd !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(expectedEnd)
        || !months || months > 36)
        return failure("Choose an extension for this subscription.", 400);
      return subscriptionMutation(await db.rpc("lumi_update_subscription_term", {
        p_id: id, p_expected_plan: expectedPlan, p_expected_end_date: expectedEnd,
        p_plan: null, p_months: months,
      }));
    }
    if (
      id &&
      method === "GET" &&
      ["launch", "bundle", "export", "open"].includes(action)
    ) {
      return service(db, id, action, origin);
    }
    if (
      id &&
      method === "POST" &&
      ["pause", "resume", "cancel"].includes(action)
    ) {
      return respond(
        await db.rpc("lumi_change_subscription", {
          p_id: id,
          p_action: action,
        }),
      );
    }
  }
  if (area === "activity" && !rawId && method === "GET") {
    return respond(
      await db
        .from("activity")
        .select("id,action,target,created_at")
        .order("id", { ascending: false })
        .limit(200),
    );
  }
  return failure("Page not found.", 404);
}

async function dashboard(db: Database) {
  const [
    customers,
    products,
    requests,
    subscriptions,
    tickets,
    instances,
    insights,
    manuals,
    inquiries,
  ] = await Promise.all([
    db
      .from("profiles")
      .select("id", { count: "exact", head: true })
      .eq("role", "customer"),
    db
      .from("products")
      .select("id", { count: "exact", head: true })
      .eq("is_active", true),
    db
      .from("subscription_requests")
      .select("id", { count: "exact", head: true })
      .eq("status", "pending"),
    db.rpc("lumi_subscriptions").eq("can_access", true),
    db
      .from("support_tickets")
      .select("id", { count: "exact", head: true })
      .neq("status", "resolved"),
    db
      .from("instances")
      .select("id", { count: "exact", head: true })
      .eq("is_active", true),
    db
      .from("insights")
      .select("id", { count: "exact", head: true })
      .eq("is_published", true),
    db
      .from("manuals")
      .select("id", { count: "exact", head: true })
      .eq("is_published", true),
    db
      .from("inquiries")
      .select("id", { count: "exact", head: true })
      .eq("status", "new"),
  ]);
  const error = [
    customers,
    products,
    requests,
    subscriptions,
    tickets,
    instances,
    insights,
    manuals,
    inquiries,
  ].find((result) => result.error)?.error;
  if (error) return databaseFailure(error);
  return json({
    customers: customers.count,
    products: products.count,
    pending_requests: requests.count,
    active_subscriptions: subscriptions.data?.length ?? 0,
    open_tickets: tickets.count,
    instances: instances.count,
    published_content: (insights.count ?? 0) + (manuals.count ?? 0),
    new_inquiries: inquiries.count,
    database: "Supabase PostgreSQL",
  });
}

export async function adminApi(
  db: Database,
  user: User,
  method: string,
  path: string[],
  fields: Fields,
) {
  const [area, rawId, action] = path;
  if (area === "tickets") return supportApi(db, user, method, path, fields);
  const id = recordId(rawId);
  if (area === "dashboard" && method === "GET" && !rawId) return dashboard(db);
  if (area === "customers") {
    if (method === "GET" && !rawId) {
      const result = await db
        .from("profiles")
        .select("*")
        .eq("role", "customer")
        .order("name");
      return result.error
        ? databaseFailure(result.error)
        : json(result.data.map((row) => ({ ...row, customer_id: row.id })));
    }
    if (
      method === "PATCH" &&
      rawId &&
      !action &&
      typeof fields.is_active === "boolean"
    ) {
      return respond(
        await db
          .from("profiles")
          .update({ is_active: fields.is_active })
          .eq("id", rawId)
          .eq("role", "customer")
          .select("*")
          .single(),
      );
    }
  }
  if (area === "requests") {
    if (method === "GET" && !rawId)
      return respond(await db.rpc("lumi_requests"));
    if (
      method === "POST" &&
      id &&
      (action === "approve" || action === "reject")
    ) {
      return subscriptionMutation(
        await db.rpc("lumi_review_request", {
          p_id: id,
          p_instance: action === "approve" ? fields.instance ?? null : null,
          p_approve: action === "approve",
        }),
      );
    }
  }
  if (action || (rawId && !id))
    return failure("Page not found.", 404);
  if (area === "manuals" || area === "insights") {
    const validMethod = !rawId
      ? method === "GET" || method === "POST"
      : method === "PATCH" || method === "DELETE";
    return validMethod
      ? adminEditorial(db, area, method, id, fields, user.name || "Lumi")
      : failure("Page not found.", 404);
  }
  if (!Object.hasOwn(catalog, area)) return failure("Page not found.", 404);
  const config = catalog[area as keyof typeof catalog];
  const columns = area === "instances" ? ["id", ...config.fields].join(",") : "*";
  if (area === "products" && method === "GET" && id) {
    return respond(await productEditorRecord(db, id));
  }
  if (method === "GET" && !rawId) {
    if (area === "products") return json(await productsFrom(db, true));
    if (area === "subscriptions")
      return respond(await db.rpc("lumi_subscriptions"));
    if (area === "plans" || area === "instances") {
      const relation = "product_record:products!product(name)";
      const result = await db
        .from(config.table)
        .select(columns + "," + relation)
        .order("id", { ascending: false });
      if (result.error) return databaseFailure(result.error);
      const rows = result.data as unknown as Array<
        Fields & {
          product_record?: { name: string };
        }
      >;
      return json(
        rows.map(({ product_record, ...row }) => ({
          ...row,
          product_name: product_record?.name,
        })),
      );
    }
    return respond(
      await db.from(config.table).select("*").order("id", { ascending: false }),
    );
  }
  const archive =
    method === "DELETE" && id && area !== "inquiries";
  if (
    !archive &&
    !(
      (method === "PATCH" && id) ||
      (method === "POST" && !rawId && area !== "inquiries")
    )
  ) {
    return failure("Page not found.", 404);
  }
  const data = archive
    ? area === "subscriptions" ? { status: "cancelled" } : { is_active: false }
    : pick(fields, config.fields);
  if (area === "products" && !archive) {
    const rows = translationRows(fields.product_translations, productTranslationFields);
    if (!rows) return failure("Provide one translation per language, in English or Burmese.", 400);
    if ("plans" in fields) {
      if (!Array.isArray(fields.plans) || (id && (!fields.previous || typeof fields.previous !== "object" || Array.isArray(fields.previous)))) {
        return failure("Open the product editor and check the plan details before saving.", 400);
      }
      // TODO: Confirm the product translation payload, snapshot and returned document
      // with the rewritten lumi_save_product RPC when it is available.
      const result = await db.rpc("lumi_save_product", {
        p_id: id, p_product: { ...data, product_translations: rows },
        p_plans: fields.plans, p_previous: id ? fields.previous : null,
      });
      if (result.error?.code === "40001") return failure(result.error.message, 409);
      if (result.error?.code === "22023") return failure(result.error.message, 400);
      return respond(result, id ? 200 : 201);
    }

    const table = db.from("products");
    const activateAfterTranslation = !id && rows.length > 0 && data.is_active !== false;
    const saved = !id
      ? await table.insert(activateAfterTranslation ? { ...data, is_active: false } : data).select("id").single()
      : await (Object.keys(data).length ? table.update(data) : table).select("id").eq("id", id).single();
    if (saved.error) return databaseFailure(saved.error);
    const product = saved.data.id as number;
    if (rows.length) {
      const result = await db.from("product_translations").upsert(
        rows.map(row => ({ ...row, product })),
        { onConflict: "product,language" },
      );
      if (result.error) {
        return id ? databaseFailure(result.error)
          : failure("The product was created. Reopen it to save the translations.", 502);
      }
    }
    if (activateAfterTranslation) {
      const result = await table.update({ is_active: true }).eq("id", product);
      if (result.error) return databaseFailure(result.error);
    }
    return respond(await productEditorRecord(db, product), id ? 200 : 201);
  }
  if (area === "instances" && "server_url" in data) {
    if (data.server_url !== null && typeof data.server_url !== "string")
      return failure("Enter a valid ERP server address.", 400);
    const address = data.server_url?.trim();
    if (address) {
      try {
        const url = new URL(address);
        const localHttp = url.protocol === "http:" && ["localhost", "127.0.0.1"].includes(url.hostname);
        if (url.username || url.password || (url.protocol !== "https:" && !localHttp))
          return failure("Enter an HTTPS server address or a local HTTP address.", 400);
        data.server_url = url.href;
      } catch {
        return failure("Enter a valid ERP server address.", 400);
      }
    } else {
      data.server_url = null;
    }
  }
  const table = db.from(config.table);
  if (!id) return respond(await table.insert(data).select(columns).single(), 201);
  return respond(await table.update(data).eq("id", id).select(columns).single());
}

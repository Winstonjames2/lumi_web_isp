"use client";
import Link from "next/link";
import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowUpRight, Check, Database, Plus, Search, X } from "lucide-react";
import { api, businessDate, send, translationFor, type Row } from "@/lib/academic-api";
import type { ContentTranslation } from "@/lib/supabase/database.types";
import { statusLabel, type Label } from "@/lib/academic-i18n";
import { planNameWithTerm, planTermLabel } from "@/lib/billing";
import { Empty, PageTitle, useLumi } from "./academic-workspace";
import { WorkspaceSkeleton } from "./workspace-skeleton";
type Choice = { value: string; label: string };
type FieldSpec = { key: string; label: string; type?: string; options?: Choice[]; optional?: boolean; initial?: string | boolean };
type Spec = { fields: FieldSpec[]; translated?: string[]; create?: boolean };
type References = { products: Row[]; plans: Row[]; instances: Row[]; customers: Row[] };
const string = (value: unknown) => value == null ? "" : String(value);
const option = (value: unknown, label: unknown): Choice => ({ value: string(value), label: string(label) });
function specifications(refs: References): Record<string, Spec> {
  const products = refs.products.map(row => option(row.id, row.name));
  const plans = refs.plans.map(row => option(row.id, string(row.product_name) + " · " + string(row.name)));
  const instances = refs.instances.map(row => option(row.id, row.name));
  const customers = refs.customers.map(row => option(row.customer_id, row.company_name));
  const active: FieldSpec = { key: "is_active", label: "Active", type: "checkbox", initial: true };
  const product: FieldSpec = { key: "product", label: "ERP product", type: "select", options: products };
  const translationFields = (keys: string[]) => keys.flatMap(key => (["en", "mm"] as const).map(language => ({
    key: key + "_" + language, label: key[0].toUpperCase() + key.slice(1) + (language === "en" ? " (English)" : " (Myanmar)"),
    type: ["body", "description", "summary", "excerpt"].includes(key) ? "textarea" : "text",
    optional: language === "mm" || key === "description",
  })));
  const translated = ["title", "excerpt", "body"];
  const editorialFields: FieldSpec[] = [
    { key: "slug", label: "URL slug" },
    { key: "is_published", label: "Published", type: "checkbox", initial: false },
    ...translationFields(translated),
  ];
  return {
    instances: { fields: [product, { key: "name", label: "Instance name" }, { key: "code", label: "Unique instance code" }, { key: "server_url", label: "ERP server URL", type: "url", optional: true }, { key: "description", label: "Description", type: "textarea", optional: true }, active] },
    insights: { fields: [{ key: "image_url", label: "Cover image URL", type: "url", optional: true }, ...editorialFields], translated },
    manuals: { fields: [product, ...editorialFields], translated },
    subscriptions: { fields: [{ key: "customer", label: "Customer", type: "select", options: customers }, { key: "plan", label: "Plan", type: "select", options: plans }, { key: "instance", label: "Assigned ERP instance", type: "select", options: instances }, { key: "status", label: "Local status", type: "select", options: [option("active", "Active"), option("paused", "Paused"), option("cancelled", "Cancelled")], initial: "active" }, { key: "start_date", label: "Start date", type: "date", initial: businessDate() }, { key: "end_date", label: "End date (leave blank to use the plan term)", type: "date", optional: true }] },
    inquiries: { create: false, fields: [{ key: "status", label: "Status", type: "select", options: [option("new", "New"), option("reviewing", "Reviewing"), option("closed", "Closed")] }] },
  };
}

export function AdminWorkspace({ tab: validTab }: { tab: Label }) {
  const { locale, t, href, run, busy, refresh } = useLumi();
  const change = useTranslations("planChange");
  const [rows, setRows] = useState<Row[]>([]);
  const [stats, setStats] = useState<Row>({});
  const [refs, setRefs] = useState<References>({ products: [], plans: [], instances: [], customers: [] });
  const [editing, setEditing] = useState<Row | null | undefined>();
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const load = useCallback(async (signal?: AbortSignal) => {
    const options = { signal };
    try {
      const [products, plans, instances, customers] = await Promise.all(
        ["products", "plans", "instances", "customers"].map(key => api<Row[]>("admin/" + key, options)));
      setRefs({ products, plans, instances, customers });
      if (validTab === "dashboard") setStats(await api<Row>("admin/dashboard", options));
      else setRows(validTab === "customers" ? customers : await api<Row[]>("admin/" + validTab, options));
      setError("");
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, [validTab]);

  const loadDashboard = useCallback((signal?: AbortSignal) => {
    void load(signal).catch(reason => {
      if (!signal?.aborted) setError(reason instanceof Error ? reason.message : "Unable to load administration.");
    });
  }, [load]);

  useEffect(() => {
    const controller = new AbortController();
    loadDashboard(controller.signal);
    return () => controller.abort();
  }, [loadDashboard]);
  const spec = specifications(refs)[validTab];
  const productList = validTab === "products";
  const createLabel = t(validTab === "insights" ? "createInsight" : validTab === "manuals" ? "createManual" : "add");
  const editorTitle = validTab === "insights" ? t(editing ? "editInsight" : "createInsight")
    : validTab === "manuals" ? t(editing ? "editManual" : "createManual")
    : `${t(editing ? "edit" : "add")} · ${t(validTab)}`;
  const filtered = rows.filter(row => JSON.stringify(row).toLowerCase().includes(query.toLowerCase()));
  async function save(data: Row) {
    const message = validTab === "manuals"
      ? (locale === "mm" ? "လမ်းညွှန်ကို သိမ်းဆည်းပြီးပါပြီ။" : "Manual saved.")
      : validTab === "insights" ? (locale === "mm" ? "ဆောင်းပါးကို သိမ်းဆည်းပြီးပါပြီ။" : "Insight saved.") : undefined;
    const ok = await run(async () => {
      await send("admin/" + validTab + (editing?.id ? "/" + editing.id : ""), data, editing?.id ? "PATCH" : "POST");
      setEditing(undefined);
    }, message);
    if (ok) {
      loadDashboard();
      refresh();
    }
  }
  async function archive(row: Row) {
    if (!window.confirm("Archive this record? Existing subscriptions are retained.")) return;
    await run(async () => { await api("admin/" + validTab + "/" + row.id, { method: "DELETE" }); await load(); refresh(); });
  }
  const metricNames: Record<string, string> = {
    customers: t("customers"),
    products: t("products"),
    pending_requests: t("pending"),
    active_subscriptions: locale === "mm" ? "အသုံးပြုနိုင်သော ဝန်ဆောင်မှုများ" : "Active subscriptions",
    open_tickets: locale === "mm" ? "မပြီးသေးသော အကူအညီတောင်းဆိုမှုများ" : "Open support tickets",
    instances: t("instances"),
    new_inquiries: locale === "mm" ? "မေးမြန်းမှုအသစ်များ" : "New inquiries",
  };
  return (
    <>
      <div className="workspace-heading-row">
        <PageTitle title={t(validTab)}>
          {validTab === "dashboard" && (locale === "mm" ? "ဖောက်သည် ဝန်ဆောင်မှုနှင့် စစ်ဆေးရန် လုပ်ငန်းများ။" : "Monitor customer access and see which requests need attention.")}
          {validTab === "insights" && (locale === "mm" ? "ERP နှင့် လုပ်ငန်းဆိုင်ရာ ဆောင်းပါးများကို စီမံပါ။" : "Manage business and ERP insights.")}
          {validTab === "manuals" && (locale === "mm" ? "လမ်းညွှန်တစ်ခုစီအတွက် ERP ထုတ်ကုန်တစ်ခု ရွေးပါ။" : "Manage user manuals for each ERP product.")}
        </PageTitle>
        {productList && <Link className="button" href={href("admin/products/new")}><Plus size={16} />{t("createProduct")}</Link>}
        {spec && spec.create !== false && (
          <button className="button" onClick={() => setEditing(null)} disabled={loading || !!error || busy}>
            <Plus size={16} />{createLabel}
          </button>
        )}
        {validTab === "dashboard" && typeof stats.database === "string" && !loading && (
          <div className="database-state">
            <Database size={16} aria-hidden="true" />
            <span>{stats.database}</span>
          </div>
        )}
      </div>
      {loading ? (
        <WorkspaceSkeleton area="admin" tab={validTab} label={t("loading")} />
      ) : error ? (
        <p role="alert" className="inline-error">
          {error}
          <button onClick={() => { setLoading(true); loadDashboard(); }}>
            {locale === "mm" ? "ပြန်စမ်းရန်" : "Retry"}
          </button>
        </p>
      ) : <div className="workspace-body">{validTab === "dashboard" ? <>
        <dl className="metrics admin-metrics">
          {["customers", "active_subscriptions", "products", "instances"].map(key => (
            <div key={key}><dt>{metricNames[key]}</dt><dd>{string(stats[key] ?? 0)}</dd></div>
          ))}
        </dl>
        <div className="portal-split admin-overview">
          <section className="portal-main">
            <h2>{locale === "mm" ? "စစ်ဆေးရန် လုပ်ငန်းများ" : "Work queue"}</h2>
            <ul className="overview-service-list">
              {[
                { path: "subscription-requests", key: "pending_requests", label: t("requests"), detail: locale === "mm" ? "တောင်းဆိုမှုများ စစ်ဆေးပြီး ERP ဝန်ဆောင်မှု သတ်မှတ်ရန်" : "Review requests and assign ERP instances." },
                { path: "support-tickets", key: "open_tickets", label: t("tickets"), detail: locale === "mm" ? "ဖောက်သည်များအား ပြန်လည် ဖြေကြားရန်" : "Respond to customers and resolve open issues." },
                { path: "inquiries", key: "new_inquiries", label: t("inquiries"), detail: locale === "mm" ? "ဝဘ်ဆိုက်မှ မေးမြန်းချက်အသစ်များ" : "Follow up on new messages from the website." },
              ].map(({ path, key, label, detail }) => <li key={path}><Link href={href("admin/" + path)}>
                <div><strong>{label}</strong><small>{detail}</small></div>
                <span className={`status ${Number(stats[key]) ? "status-pending" : "status-active"}`}>{string(stats[key] ?? 0)}</span>
                <ArrowUpRight size={16} aria-hidden="true" />
              </Link></li>)}
            </ul>
          </section>
          <aside className="portal-aside">
            <section>
              <h2>{locale === "mm" ? "ထုတ်ကုန်နှင့် အကြောင်းအရာ" : "Catalogue and content"}</h2>
              <p>{string(stats.published_content ?? 0)} {locale === "mm" ? "ဆောင်းပါးနှင့် လမ်းညွှန် ထုတ်ဝေထားသည်" : "insights and manuals published"}</p>
              <Link className="portal-resource" href={href("admin/erp-instances")}>{t("instances")}<ArrowUpRight size={15} /></Link>
              <Link className="portal-resource" href={href("admin/products")}>{t("products")}<ArrowUpRight size={15} /></Link>
              <Link className="portal-resource" href={href("admin/insights")}>{t("insights")}<ArrowUpRight size={15} /></Link>
              <Link className="portal-resource" href={href("admin/manuals")}>{t("manuals")}<ArrowUpRight size={15} /></Link>
            </section>
          </aside>
        </div>
      </> : <>
        <div className="table-toolbar"><label className="search-input"><Search size={17} /><input aria-label="Filter records" placeholder={locale === "mm" ? "မှတ်တမ်းရှာရန်" : "Filter records"} value={query} onChange={event => setQuery(event.target.value)} /></label><span className="muted">{filtered.length} {locale === "mm" ? "မှတ်တမ်း" : "records"}</span></div>
        {!filtered.length ? <Empty /> : <div className="table-scroll"><table><thead><tr><th>{locale === "mm" ? "မှတ်တမ်း" : "Record"}</th><th>{locale === "mm" ? "အသေးစိတ်" : "Details"}</th><th>{locale === "mm" ? "အခြေအနေ" : "Status"}</th><th>{locale === "mm" ? "လုပ်ဆောင်ချက်" : "Actions"}</th></tr></thead><tbody>{filtered.map(row => {
          const entries = row.content_translations as ContentTranslation[] | undefined;
          const title = translationFor(entries ?? [], locale)?.title;
          const heading = title || row.name || row.subject || row.customer_name || row.company_name || row.slug || row.id;
          const detail = validTab === "manuals"
            ? refs.products.find(product => product.id === row.product)?.name ?? (locale === "mm" ? "ERP ထုတ်ကုန် ရွေးပါ" : "ERP product required")
            : row.message || row.description || row.email || row.product_name || row.category || row.slug;
          const productEdit = href(`admin/products/${row.id}/edit`);
          const planTerm = planTermLabel(locale, row.billing_cycle, row.is_trial === true);
          const requested = planNameWithTerm(string(row.plan_name), locale, row.billing_cycle, row.is_trial === true);
          return <tr key={string(row.id)}><td><strong>{productList ? <Link href={productEdit} className="product-record-link">{string(heading)}</Link> : string(heading)}</strong>
            {validTab === "requests" && row.subscription ? <small>{change("request")} · {string(row.workspace_name)}<br />{change("transition", {
              previous: planNameWithTerm(string(row.previous_plan_name), locale, row.previous_billing_cycle, row.previous_is_trial === true), requested,
            })}</small> : Boolean(row.plan_name) && <small>{validTab === "requests" ? requested : string(row.plan_name)}</small>}
            {row.name && row.product_name ? <small>{string(row.product_name)}</small> : null}</td>
            <td className="detail-cell">{string(detail)}{row.server_url ? <small>{string(row.server_url)}</small> : null}{row.price != null && <small>{string(row.price)} MMK{planTerm && ` · ${planTerm}`}</small>}{row.instance_name ? <small>{string(row.instance_name)}</small> : null}{row.start_date ? <small>{string(row.start_date)} – {string(row.end_date) || "—"}</small> : null}</td>
            <td>{row.status ? <span className={"status status-" + row.status}>{statusLabel(locale, string(row.status))}</span> : <span className={"status " + ((row.is_active ?? row.is_published) ? "status-active" : "status-paused")}>{(row.is_active ?? row.is_published) ? (row.is_published !== undefined ? "Published" : t("active")) : (row.is_published !== undefined ? "Draft" : "Archived")}</span>}</td>
            <td>{validTab === "requests" ? <RequestDecision row={row} refs={refs} onDone={loadDashboard} /> : validTab === "customers" ? <button className="text-button" disabled={busy} onClick={() => void run(async () => { await send("admin/customers/" + row.id, { is_active: !row.is_active }, "PATCH"); await load(); })}>{row.is_active ? "Disable" : "Enable"}</button> :
              <div className="actions">{productList ? <Link className="text-button" href={productEdit}>{t("edit")}</Link> : <button className="text-button" onClick={() => setEditing(row)}>{t("edit")}</button>}{validTab !== "inquiries" && <button className="text-button danger" disabled={busy} onClick={() => archive(row)}>{t("archive")}</button>}</div>}</td></tr>;
        })}</tbody></table></div>}
      </>}</div>}
      {editing !== undefined && spec && <RecordEditor key={validTab + string(editing?.id || "new")} spec={spec} initial={editing} onClose={() => setEditing(undefined)} onSave={save} title={editorTitle} />}
    </>
  );
}

function RequestDecision({ row, refs, onDone }: { row: Row; refs: References; onDone: () => void }) {
  const { t, run, busy } = useLumi();
  const change = useTranslations("planChange");
  const [instance, setInstance] = useState("");
  if (row.status !== "pending") return <span className="muted">—</span>;
  const planChange = Boolean(row.subscription);
  const plan = refs.plans.find(p => p.id === row.plan);
  const available = refs.instances.filter(i => i.product === plan?.product && i.is_active);

  async function decide(action: "approve" | "reject") {
    if (action === "reject" && !window.confirm("Reject this request?")) return;
    const data = action === "approve" && !planChange ? { instance: Number(instance) } : {};
    const saved = await run(async () => { await send(`admin/requests/${row.id}/${action}`, data); },
      planChange ? change(action === "approve" ? "approved" : "rejected") : undefined);
    if (saved) onDone();
  }

  return <div className="request-decision">
    {!planChange && <select aria-label={"Assign instance for request " + row.id} value={instance} onChange={event => setInstance(event.target.value)}>
      <option value="">Choose instance</option>
      {available.map(i => <option key={string(i.id)} value={string(i.id)}>{string(i.name)}</option>)}
    </select>}
    <div className="actions">
      <button className="button small" disabled={busy || (!planChange && !instance)} onClick={() => void decide("approve")}>{planChange ? change("approve") : t("approve")}</button>
      <button className="text-button danger" disabled={busy} onClick={() => void decide("reject")}>{t("reject")}</button>
    </div>
  </div>;
}
function RecordEditor({ spec, initial, title, onClose, onSave }: { spec: Spec; initial: Row | null; title: string; onClose: () => void; onSave: (data: Row) => Promise<void> }) {
  const { t, busy } = useLumi();
  const dialog = useRef<HTMLDialogElement>(null);
  const [values, setValues] = useState<Record<string, string | boolean>>(() => {
    const result: Record<string, string | boolean> = {};
    const entries = initial?.content_translations as ContentTranslation[] | undefined;
    for (const field of spec.fields) {
      const match = field.key.match(/^(.*)_(en|mm)$/);
      const value = match && spec.translated?.includes(match[1])
        ? (entries?.find(tr => tr.language === match[2]) as Record<string, unknown> | undefined)?.[match[1]]
        : initial?.[field.key];
      result[field.key] = value == null ? field.initial ?? (field.type === "checkbox" ? false : "") : field.type === "checkbox" ? Boolean(value) : String(value);
    }
    return result;
  });
  useEffect(() => { dialog.current?.showModal(); }, []);
  function changeValue(key: string, value: string | boolean) {
    setValues(current => {
      const next = { ...current, [key]: value };
      if (Object.hasOwn(current, "end_date") && (key === "plan" || key === "start_date")) next.end_date = "";
      return next;
    });
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); const data: Row = {};
    for (const field of spec.fields) {
      if (spec.translated?.some(key => field.key === key + "_en" || field.key === key + "_mm")) continue;
      const value = values[field.key];
      data[field.key] = field.type === "checkbox" ? value : field.type === "number" ? Number(value)
        : field.type === "select" && !["status", "customer"].includes(field.key) ? value ? Number(value) : null : field.type === "date" && !value ? null : value;
    }
    const columns = spec.translated;
    if (columns) {
      const existing = initial?.content_translations as ContentTranslation[] | undefined;
      data.content_translations = (["en", "mm"] as const)
        .filter(language => language === "en" || existing?.some(row => row.language === language)
          || columns.some(key => string(values[key + "_" + language]).trim()))
        .map(language => Object.fromEntries([
          ["language", language], ...columns.map(key => [key, string(values[key + "_" + language])]),
        ]));
    }
    await onSave(data);
  }
  return <dialog className="record-dialog" ref={dialog} onCancel={onClose} aria-labelledby="record-editor-title"><form onSubmit={submit}><div className="dialog-heading"><h2 id="record-editor-title">{title}</h2><button type="button" className="text-button" aria-label={t("dismiss")} onClick={onClose}><X size={20} /></button></div>
    <fieldset disabled={busy}>{spec.fields.map(field => <label className={"field " + (field.type === "checkbox" ? "checkbox-field" : "")} key={field.key}><span>{field.label}</span>
      {field.type === "textarea" ? <textarea value={string(values[field.key])} onChange={e => changeValue(field.key, e.target.value)} required={!field.optional} rows={field.key.startsWith("body") ? 7 : 3} /> :
        field.type === "select" ? <select required={!field.optional} value={string(values[field.key])} onChange={e => changeValue(field.key, e.target.value)}><option value="">—</option>{field.options?.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}</select> :
          field.type === "checkbox" ? <input type="checkbox" checked={Boolean(values[field.key])} onChange={e => changeValue(field.key, e.target.checked)} /> :
            <input type={field.type || "text"} value={string(values[field.key])} onChange={e => changeValue(field.key, e.target.value)} required={!field.optional} min={field.type === "number" ? 0 : undefined} maxLength={field.key === "image_url" ? 2048 : undefined} />}
    </label>)}<div className="dialog-actions"><button type="button" className="button secondary" onClick={onClose}>{t("cancel")}</button><button className="button">{t("save")}<Check size={16} /></button></div></fieldset>
  </form></dialog>;
}

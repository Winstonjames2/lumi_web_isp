"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Plus, X } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { api, send, type Plan, type Product } from "@/lib/academic-api";
import { billingCycleLabel, isBillingCycle } from "@/lib/billing";
import { PageTitle, useLumi } from "./academic-workspace";
import { WorkspaceSkeleton } from "./workspace-skeleton";

type SavedPlan = Omit<Plan, "product_name" | "price"> & { price: number };
type ProductDocument = Omit<Product, "plans"> & { plans: SavedPlan[] };
type PlanDraft = Pick<Plan, "name" | "price" | "billing_cycle" | "is_active"> & { id?: number; key: string };
const contentFields = ["tagline", "summary", "description"] as const;

function drafts(document: ProductDocument): PlanDraft[] {
  return document.plans.map(plan => ({ ...plan, price: String(plan.price), key: "plan-" + plan.id }));
}

export function AdminProductEditor({ product }: { product: "new" | number }) {
  const { href, t, locale, busy, run } = useLumi();
  const router = useRouter();
  const mm = locale === "mm";
  const [record, setRecord] = useState<ProductDocument>();
  const [plans, setPlans] = useState<PlanDraft[]>([]);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const nextDraft = useRef(0);
  const creating = product === "new";
  const list = href("admin/products");
  const title = t(creating ? "createProduct" : "editProduct");
  const endpoint = creating ? "admin/products" : "admin/products/" + product;
  const fieldLabels = {
    tagline: mm ? "ဆောင်ပုဒ်" : "Tagline",
    summary: mm ? "အကျဉ်းချုပ်" : "Summary",
    description: mm ? "အသေးစိတ် ဖော်ပြချက်" : "Detailed description",
  };

  useEffect(() => {
    if (creating) return;
    const controller = new AbortController();
    api<ProductDocument>(endpoint, { signal: controller.signal }).then(document => {
      if (controller.signal.aborted) return;
      setRecord(document);
      setPlans(drafts(document));
    }).catch(reason => {
      if (!controller.signal.aborted) setError(reason instanceof Error ? reason.message : "Unable to load product.");
    });
    return () => controller.abort();
  }, [attempt, creating, endpoint]);

  function addPlan() {
    const key = "draft-" + nextDraft.current++;
    setPlans(current => [...current, { key, name: "", price: "", billing_cycle: "monthly", is_active: true }]);
  }

  function updatePlan(key: string, changes: Partial<PlanDraft>) {
    setPlans(current => current.map(plan => plan.key === key ? { ...plan, ...changes } : plan));
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const read = (key: string) => String(form.get(key) ?? "").trim();
    const productTranslations = (["en", "mm"] as const).map(language => ({
      language,
      ...Object.fromEntries(contentFields.map(field => [field, read(field + "-" + language)])),
    })).filter(row => row.language === "en" || contentFields.some(field => read(field + "-mm")));

    await run(async () => {
      const saved = await send<ProductDocument>(endpoint, {
        name: read("name"), slug: read("slug"), category: read("category"),
        is_active: form.has("is-active"), product_translations: productTranslations, previous: record,
        plans: plans.map(plan => ({
          id: plan.id, name: plan.name.trim(), price: Number(plan.price),
          billing_cycle: plan.billing_cycle, is_active: plan.is_active,
        })),
      }, creating ? "POST" : "PATCH");
      if (creating) {
        router.replace(href(`admin/products/${saved.id}/edit`));
      } else {
        setRecord(saved);
        setPlans(drafts(saved));
      }
    }, creating
      ? (mm ? "ERP ထုတ်ကုန် ဖန်တီးပြီးပါပြီ။" : "ERP product created.")
      : (mm ? "ERP ထုတ်ကုန်နှင့် အစီအစဉ်များ သိမ်းပြီးပါပြီ။" : "Product and plans saved."));
  }

  return (
    <div className="product-editor">
      <Link className="text-link product-editor-back" href={list}><ArrowLeft size={16} />{t("products")}</Link>
      <PageTitle title={title}>{record?.name}</PageTitle>
      {error ? (
        <p role="alert" className="inline-error">
          {error}
          <button onClick={() => { setError(""); setAttempt(value => value + 1); }}>{mm ? "ပြန်စမ်းရန်" : "Retry"}</button>
        </p>
      ) : !creating && !record ? <WorkspaceSkeleton area="admin" tab="products" label={t("loading")} /> : (
        <form className="product-editor-form" onSubmit={save}>
          <fieldset disabled={busy}>
            <section className="product-edit-section">
              <div>
                <h2>{mm ? "ထုတ်ကုန် အချက်အလက်" : "Product details"}</h2>
                <p>{mm ? "ထုတ်ကုန်စာရင်းတွင် ပြသမည့် အမည်နှင့် လိပ်စာကို သတ်မှတ်ပါ။" : "Set the public name, URL slug, and catalogue visibility."}</p>
              </div>
              <div className="product-edit-fields">
                <label className="field"><span>{mm ? "ထုတ်ကုန်အမည်" : "Product name"}</span><input name="name" defaultValue={record?.name} maxLength={140} required /></label>
                <div className="product-edit-pair">
                  <label className="field"><span>URL slug</span><input name="slug" defaultValue={record?.slug} maxLength={80} pattern="[a-z0-9][a-z0-9_\-]{0,79}" required /></label>
                  <label className="field"><span>{mm ? "အမျိုးအစား" : "Category"}</span><input name="category" defaultValue={record?.category} maxLength={180} required /></label>
                </div>
                <label className="field checkbox-field"><input name="is-active" type="checkbox" defaultChecked={record?.is_active ?? true} /><span>{mm ? "ကတ်တလောက်တွင် ပြသရန်" : "Visible in catalogue"}</span></label>
              </div>
            </section>

            <section className="product-edit-section">
              <div>
                <h2>{mm ? "ထုတ်ကုန်စာမျက်နှာ" : "Product page copy"}</h2>
                <p>{mm ? "မြန်မာ ဘာသာပြန်ကို ဖြည့်နိုင်ပါသည်။" : "Add English copy and an optional Burmese translation."}</p>
              </div>
              <div className="product-edit-pair">
                {(["en", "mm"] as const).map(language => {
                  const translation = record?.product_translations.find(row => row.language === language);
                  return (
                    <fieldset className="product-editor-language" key={language}>
                      <legend>{language === "en" ? "English" : "မြန်မာ"}</legend>
                      {contentFields.map(field => (
                        <label className="field" key={field}>
                          <span>{fieldLabels[field]}</span>
                          {field === "tagline"
                            ? <input name={field + "-" + language} defaultValue={translation?.[field]} required={language === "en"} maxLength={180} />
                            : <textarea name={field + "-" + language} defaultValue={translation?.[field]} rows={field === "summary" ? 3 : 5} required={language === "en" && field === "summary"} />}
                        </label>
                      ))}
                    </fieldset>
                  );
                })}
              </div>
            </section>

            <section className="product-edit-section">
              <div>
                <h2>{mm ? "စာရင်းသွင်းမှု အစီအစဉ်များ" : "Subscription plans"}</h2>
                <p>{mm ? "ဈေးနှုန်းကို ကာလတစ်ခုစာ ကျပ်ငွေဖြင့် သတ်မှတ်ပါ။" : "Set the total price in MMK for each billing period."}</p>
              </div>
              <div className="product-edit-fields">
                {!plans.length && <p className="product-editor-empty">{mm ? "အစီအစဉ် မရှိသေးပါ။" : "No plans for this product yet."}</p>}
                {plans.map(plan => (
                  <fieldset className="product-editor-plan" key={plan.key}>
                    <legend>{plan.id ? (mm ? "အစီအစဉ်" : "Plan") : (mm ? "အစီအစဉ်အသစ်" : "New plan")}</legend>
                    <div className="product-editor-plan-fields">
                      <label className="field"><span>{mm ? "အစီအစဉ် အမည်" : "Plan name"}</span><input value={plan.name} onChange={e => updatePlan(plan.key, { name: e.target.value })} required /></label>
                      <label className="field"><span>{t("price")}</span><input type="number" min={0} max={999999999999} step={1} value={plan.price} onChange={e => updatePlan(plan.key, { price: e.target.value })} required /></label>
                      <label className="field"><span>{mm ? "ငွေပေးချေမှု ကာလ" : "Billing cycle"}</span>
                        <select value={plan.billing_cycle} onChange={event => {
                          const cycle = event.target.value;
                          if (isBillingCycle(cycle)) updatePlan(plan.key, { billing_cycle: cycle });
                        }}>
                          <option value="monthly">{billingCycleLabel(locale, "monthly")}</option>
                          <option value="annual">{billingCycleLabel(locale, "annual")}</option>
                        </select>
                      </label>
                    </div>
                    <div className="product-editor-plan-actions">
                      <label className="field checkbox-field"><input type="checkbox" checked={plan.is_active} onChange={e => updatePlan(plan.key, { is_active: e.target.checked })} /><span>{t("active")}</span></label>
                      {!plan.id && <button className="text-button danger" type="button" onClick={() => setPlans(current => current.filter(row => row.key !== plan.key))}><X size={15} />{mm ? "ဖယ်ရန်" : "Remove draft"}</button>}
                    </div>
                  </fieldset>
                ))}
                <button className="button secondary small" type="button" onClick={addPlan}><Plus size={16} />{mm ? "အစီအစဉ် ထည့်ရန်" : "Add plan"}</button>
              </div>
            </section>
          </fieldset>
          <footer className="product-editor-footer">
            <Link href={list} className="button secondary">{t("cancel")}</Link>
            <button className="button" disabled={busy}>{creating ? title : t("save")}</button>
          </footer>
        </form>
      )}
    </div>
  );
}

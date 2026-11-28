"use client";
import Link from "next/link";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { api, displayDate, money, send, subscriptionStatus, type Activity, type RequestItem, type Subscription, type Ticket, type User } from "@/lib/academic-api";
import { statusLabel, type Label } from "@/lib/academic-i18n";
import { planNameWithTerm, planTermLabel } from "@/lib/billing";
import { Empty, PageTitle, useLumi } from "./academic-workspace";
import { WorkspaceSkeleton } from "./workspace-skeleton";
import { InstanceWorkspace, type InstanceSection } from "./instance-workspace";
import { CustomerOverview } from "./customer-portal/customer-overview";
import { CustomerSupport } from "./customer-portal/customer-support";
import { CompanyProfile } from "./customer-portal/company-profile";

function CustomerRequests({ requests }: { requests: RequestItem[] }) {
  const { locale, t } = useLumi();
  const change = useTranslations("planChange");
  const submittedAt = new Intl.DateTimeFormat(locale === "mm" ? "my-MM" : "en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Yangon",
  });

  return (
    <div className="record-list request-list">
      {requests.map(row => {
        const requested = planNameWithTerm(row.plan_name, locale, row.billing_cycle, row.is_trial);
        const previous = row.previous_plan_name
          ? planNameWithTerm(row.previous_plan_name, locale, row.previous_billing_cycle, row.previous_is_trial ?? false) : null;
        return (
          <article key={row.id} className="list-row request-row">
            <div>
              <h3>{row.product_name}</h3>
              {row.subscription && <p>{change("request")} · {row.workspace_name}</p>}
            </div>
            <dl className="request-details">
              <div>
                <dt>{t("requestPlan")}</dt>
                <dd>{previous ? change("transition", { previous, requested }) : requested}</dd>
              </div>
              <div>
                <dt>{t("requestSubmitted")}</dt>
                <dd>
                  <time dateTime={row.created_at} title={locale === "mm" ? "မြန်မာစံတော်ချိန်" : "Myanmar time"}>
                    {submittedAt.format(new Date(row.created_at))} MMT
                  </time>
                </dd>
              </div>
              <div>
                <dt>{t("requestStatus")}</dt>
                <dd><span className={"status status-" + row.status}>{statusLabel(locale, row.status)}</span></dd>
              </div>
            </dl>
            {row.message && <p className="request-message">{row.message}</p>}
          </article>
        );
      })}
      {!requests.length && <Empty />}
    </div>
  );
}

export function CustomerWorkspace({ tab: validTab, user, instanceId, instanceSection = "overview" }: {
  tab: Label;
  user: User;
  instanceId?: number;
  instanceSection?: InstanceSection;
}) {
  const { locale, t, href, busy, run, setUser } = useLumi();
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [requests, setRequests] = useState<RequestItem[]>([]);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [activity, setActivity] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const load = useCallback(async (signal?: AbortSignal) => {
    const options = { signal };
    try {
      const [subs, reqs, help, events] = await Promise.all([
        api<Subscription[]>("customer/subscriptions", options), api<RequestItem[]>("customer/requests", options),
        api<Ticket[]>("customer/tickets", options), api<Activity[]>("customer/activity", options),
      ]);
      setSubscriptions(subs); setRequests(reqs); setTickets(help); setActivity(events); setError("");
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);
  const loadServices = useCallback((signal?: AbortSignal) => {
    void load(signal).catch(reason => {
      if (!signal?.aborted) setError(reason instanceof Error ? reason.message : "Unable to load services.");
    });
  }, [load]);

  useEffect(() => {
    const controller = new AbortController();
    loadServices(controller.signal);
    return () => controller.abort();
  }, [loadServices]);
  const selectedInstance = subscriptions.find(subscription => subscription.id === instanceId);
  const billingLabels = {
    service: t("services"),
    plan: t("plans"),
    price: t("price"),
    start: locale === "mm" ? "စတင်ရက်" : "Start date",
    end: locale === "mm" ? "ပြီးဆုံးရက်" : "End date",
    status: locale === "mm" ? "အခြေအနေ" : "Status",
  };
  async function transition(subscription: Subscription, action: string) {
    if (action === "cancel" && !window.confirm(locale === "mm" ? "ဝန်ဆောင်မှုကို ပယ်ဖျက်မည်လား။" : "Cancel this local subscription?")) return;
    await run(async () => { await send("customer/subscriptions/" + subscription.id + "/" + action, {}); await load(); });
  }
  const updateTicketStatus = useCallback((id: number, status: Ticket["status"]) => {
    setTickets(current => current.map(ticket => ticket.id === id && ticket.status !== status ? { ...ticket, status } : ticket));
  }, []);
  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); const data = Object.fromEntries(new FormData(event.currentTarget));
    await run(async () => { setUser(await send("customer/profile", data, "PATCH")); },
      locale === "mm" ? "ကုမ္ပဏီအချက်အလက်များ သိမ်းဆည်းပြီးပါပြီ။" : "Company profile saved.");
  }
  const services = <div className="service-list">{subscriptions.length ? subscriptions.map(sub => {
    const status = subscriptionStatus(sub);
    const unavailable = status === "active" && !sub.can_access;
    return <article className="service-row" key={sub.id} id={`service-${sub.id}`}>
    <div className="service-top"><div><h3>{sub.workspace_label || sub.product_name}</h3><p>{sub.instance_name} · {planNameWithTerm(sub.plan_name, locale, sub.billing_cycle, sub.is_trial)}</p></div><span className={"status status-" + (unavailable ? "paused" : status)}>{unavailable ? (locale === "mm" ? "အသုံးပြုခွင့် မရရှိနိုင်သေးပါ။" : "Access unavailable") : statusLabel(locale, status)}</span></div>
    <dl className="inline-details"><div><dt>{locale === "mm" ? "စတင်ရက်" : "Starts"}</dt><dd>{displayDate(sub.start_date, locale)}</dd></div><div><dt>{locale === "mm" ? "ပြီးဆုံးရက်" : "Ends"}</dt><dd>{sub.end_date ? displayDate(sub.end_date, locale) : "—"}</dd></div></dl>
    <div className="actions">
      <Link className="button secondary small" href={href("portal/instances/" + sub.id)}>
        {locale === "mm" ? "ဝန်ဆောင်မှု စီမံရန်" : "Manage instance"}<ArrowRight size={15} />
      </Link>
    </div>
  </article>; }) : <Empty><p>{locale === "mm" ? "ဝန်ဆောင်မှု မရှိသေးပါ။ အစီအစဉ်ကို ရွေးပြီး တောင်းဆိုနိုင်ပါသည်။" : "No ERP services assigned yet. Explore a plan and submit a request."}</p><Link className="button small" href={href("features")}>{t("explore")}<ArrowRight size={15} /></Link></Empty>}</div>;
  return (
    <>
      <div className="workspace-heading-row">
        <PageTitle title={selectedInstance ? selectedInstance.workspace_label || selectedInstance.instance_name : t(validTab === "billing" ? "subscriptions" : validTab)}>
          {validTab === "overview" && (user.company_name
            ? locale === "mm" ? user.company_name + " ၏ ဝန်ဆောင်မှုများနှင့် လတ်တလော အခြေအနေ" : "Service access and recent updates for " + user.company_name + "."
            : locale === "mm" ? "ဝန်ဆောင်မှုများနှင့် လတ်တလော အခြေအနေ" : "Review service access and recent account updates.")}
          {validTab === "support" && (locale === "mm"
            ? "ERP အသုံးပြုခွင့်၊ အစီအစဉ်နှင့် လုပ်ငန်းဆိုင်ရာ အကူအညီ ရယူပါ။"
            : "Get help with ERP access, subscriptions, and workspace issues.")}
          {validTab === "billing" && (locale === "mm"
            ? "အစီအစဉ်ဈေးနှုန်းများ၊ ဝန်ဆောင်မှုရက်စွဲများနှင့် အခြေအနေကို ကြည့်ပါ။"
            : "Review your plans, service dates, and subscription status.")}
          {validTab === "requests" && t("requestStartNote")}
        </PageTitle>
        {validTab === "billing" && (
          <Link className="button" href={href("features")}>
            {locale === "mm" ? "အစီအစဉ်များကို ကြည့်ရန်" : "Browse plans"}
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        )}
      </div>
      {loading ? (
        <WorkspaceSkeleton area="customer" tab={validTab} label={t("loading")} />
      ) : error ? (
        <p className="inline-error" role="alert">
          {error}
          <button onClick={() => { setLoading(true); loadServices(); }}>
            {locale === "mm" ? "ပြန်စမ်းရန်" : "Retry"}
          </button>
        </p>
      ) : <div className="workspace-body">
      {validTab === "overview" && <CustomerOverview subscriptions={subscriptions} requests={requests} tickets={tickets} activity={activity} />}
      {validTab === "services" && (instanceId === undefined ? services : selectedInstance ? (
        <InstanceWorkspace subscription={selectedInstance} section={instanceSection}
          pendingPlanChange={requests.find(request => request.status === "pending" && request.subscription === selectedInstance.id)}
          onSaved={load} onTransition={transition} />
      ) : <Empty>{locale === "mm" ? "ဝန်ဆောင်မှု မတွေ့ပါ။" : "This instance is unavailable."}</Empty>)}
      {validTab === "billing" && (subscriptions.length ? (
        <div className="table-scroll">
          <table className="subscription-table" role="table" aria-label={t("subscriptions")}>
            <thead role="rowgroup">
              <tr role="row">
                {Object.entries(billingLabels).map(([key, label]) => (
                  <th key={key} role="columnheader" scope="col">{label}</th>
                ))}
              </tr>
            </thead>
            <tbody role="rowgroup">
              {subscriptions.map(sub => {
                const term = planTermLabel(locale, sub.billing_cycle, sub.is_trial);
                return (
                  <tr key={sub.id} role="row">
                    <td role="cell"><strong>{sub.product_name}</strong><small>{sub.instance_name}</small></td>
                    <td role="cell"><span className="subscription-field-label" aria-hidden="true">{billingLabels.plan}</span>{sub.plan_name}</td>
                    <td role="cell" className="subscription-price"><span className="subscription-field-label" aria-hidden="true">{billingLabels.price}</span>{money(sub.price)}{term && <small>{term}</small>}</td>
                    <td role="cell"><span className="subscription-field-label" aria-hidden="true">{billingLabels.start}</span><time dateTime={sub.start_date}>{displayDate(sub.start_date, locale)}</time></td>
                    <td role="cell"><span className="subscription-field-label" aria-hidden="true">{billingLabels.end}</span>{sub.end_date ? <time dateTime={sub.end_date}>{displayDate(sub.end_date, locale)}</time> : "—"}</td>
                    <td role="cell"><span className="subscription-field-label" aria-hidden="true">{billingLabels.status}</span><span className={"status status-" + subscriptionStatus(sub)}>{statusLabel(locale, subscriptionStatus(sub))}</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : <Empty>{locale === "mm" ? "စာရင်းသွင်းထားသည့် အစီအစဉ် မရှိသေးပါ။" : "You have no subscriptions yet."}</Empty>)}
      {validTab === "requests" && <CustomerRequests requests={requests} />}
      {validTab === "support" && <CustomerSupport tickets={tickets} onCreated={ticket => setTickets(current => [ticket, ...current])} onStatus={updateTicketStatus} />}
      {validTab === "activity" && <div className="record-list">{activity.map(row => <div className="list-row" key={row.id}><div><h3>{row.action}</h3><p>{row.target}</p></div><time dateTime={row.created_at}>{new Date(row.created_at).toLocaleString()}</time></div>)}{!activity.length && <Empty />}</div>}
      {validTab === "profile" && <CompanyProfile user={user} onSave={saveProfile} />}
      </div>}
    </>
  );
}

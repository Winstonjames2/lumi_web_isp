import Link from "next/link";
import { ArrowRight, ArrowUpRight, BookOpen, CalendarDays, Headphones } from "lucide-react";
import { businessDate, displayDate, subscriptionStatus, type Activity, type RequestItem, type Subscription, type Ticket } from "@/lib/academic-api";
import { statusLabel } from "@/lib/academic-i18n";
import { planNameWithTerm } from "@/lib/billing";
import { Empty, useLumi } from "../academic-workspace";

export function CustomerOverview({ subscriptions, requests, tickets, activity }: {
  subscriptions: Subscription[];
  requests: RequestItem[];
  tickets: Ticket[];
  activity: Activity[];
}) {
  const { locale, href, t } = useLumi();
  const mm = locale === "mm";
  const today = businessDate();
  const pending = requests.filter(request => request.status === "pending");
  const openTickets = tickets.filter(ticket => ticket.status !== "resolved");
  const nextEnd = subscriptions.filter((item): item is Subscription & { end_date: string } =>
    item.status !== "cancelled" && item.end_date !== null && item.end_date >= today)
    .sort((left, right) => left.end_date.localeCompare(right.end_date))[0];
  const metrics = [
    { label: mm ? "အသုံးပြုနိုင်သော ဝန်ဆောင်မှုများ" : "Active services", count: subscriptions.filter(item => item.can_access).length, path: "instances" },
    { label: t("pending"), count: pending.length, path: "requests" },
    { label: mm ? "မပြီးသေးသော အကူအညီ တောင်းဆိုမှုများ" : "Open support tickets", count: openTickets.length, path: "support" },
  ];

  return (
    <div className="customer-overview">
      <div className="overview-metrics">
        {metrics.map(metric => <Link href={href("portal/" + metric.path)} key={metric.path}>
          <span>{metric.label}</span><strong>{metric.count}</strong><ArrowUpRight size={17} aria-hidden="true" />
        </Link>)}
      </div>
      <div className="portal-split">
        <div className="portal-main">
          <section>
            <div className="workspace-section-heading">
              <h2>{t("services")}</h2>
              <Link className="text-link" href={href("portal/instances")}>{mm ? "အားလုံး ကြည့်ရန်" : "View all"}<ArrowRight size={15} aria-hidden="true" /></Link>
            </div>
            {subscriptions.length ? <ul className="overview-service-list">
              {subscriptions.slice(0, 5).map(item => {
                const status = subscriptionStatus(item, today);
                const label = status === "active" && !item.can_access
                  ? mm ? "အသုံးပြုခွင့် မရရှိနိုင်ပါ။" : "Access unavailable"
                  : statusLabel(locale, status);
                return <li key={item.id}><Link href={href("portal/instances/" + item.id)}>
                  <div><strong>{item.workspace_label || item.product_name}</strong><small>{item.instance_name} · {planNameWithTerm(item.plan_name, locale, item.billing_cycle, item.is_trial)}</small></div>
                  <span className={`status status-${status === "active" && !item.can_access ? "paused" : status}`}>{label}</span>
                  <ArrowRight size={16} aria-hidden="true" />
                </Link></li>;
              })}
            </ul> : <Empty><p>{mm ? "ERP ဝန်ဆောင်မှု မသတ်မှတ်ရသေးပါ။" : "Your workspaces will appear here once a request is approved."}</p>
              <Link className="button small" href={href("features")}>{t("explore")}<ArrowRight size={15} /></Link>
            </Empty>}
          </section>
          <section>
            <div className="workspace-section-heading">
              <h2>{mm ? "လတ်တလော လုပ်ဆောင်မှု" : "Recent activity"}</h2>
              <Link className="text-link" href={href("portal/activity")}>{mm ? "မှတ်တမ်း ကြည့်ရန်" : "Activity log"}<ArrowRight size={15} aria-hidden="true" /></Link>
            </div>
            {activity.length ? <ol className="overview-timeline">
              {activity.slice(0, 4).map(item => <li key={item.id}>
                <div><strong>{item.action}</strong>{item.target && <small>{item.target}</small>}</div>
                <time dateTime={item.created_at}>{displayDate(item.created_at, locale)}</time>
              </li>)}
            </ol> : <p className="field-help">{mm ? "လုပ်ဆောင်မှု မရှိသေးပါ။" : "Recent subscription and support updates will appear here."}</p>}
          </section>
        </div>
        <aside className="portal-aside">
          <section>
            <CalendarDays size={21} aria-hidden="true" />
            <h2>{mm ? "နောက်ဆုံး အသုံးပြုနိုင်မည့်ရက်" : "Next subscription end"}</h2>
            {nextEnd ? <>
              <time className="overview-end-date" dateTime={nextEnd.end_date}>{displayDate(nextEnd.end_date, locale)}</time>
              <p>{nextEnd.workspace_label || nextEnd.product_name} · {planNameWithTerm(nextEnd.plan_name, locale, nextEnd.billing_cycle, nextEnd.is_trial)}</p>
              <Link className="text-link" href={href(`portal/instances/${nextEnd.id}/subscription`)}>{mm ? "အစီအစဉ် စီမံရန်" : "Manage subscription"}<ArrowRight size={15} /></Link>
            </> : <p>{mm ? "မကြာမီ ကုန်ဆုံးမည့် သက်တမ်း မရှိပါ။" : "No upcoming subscription end dates."}</p>}
          </section>
          <section>
            <h2>{mm ? "အကူအညီ ရယူရန်" : "Help and resources"}</h2>
            <Link className="portal-resource" href={href("manual")}><BookOpen size={17} />{t("manuals")}<ArrowUpRight size={15} /></Link>
            <Link className="portal-resource" href={href("portal/support")}><Headphones size={17} />{t("support")}<ArrowRight size={15} /></Link>
          </section>
        </aside>
      </div>
    </div>
  );
}

"use client";

import { Activity, ArrowRight, ArrowUpRight, Database, FileSpreadsheet, Globe2, HardDrive, Laptop, MapPin, Monitor, Power, Smartphone } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRef, useState } from "react";
import { displayDate, subscriptionStatus, type Subscription } from "@/lib/academic-api";
import { statusLabel } from "@/lib/academic-i18n";
import { planNameWithTerm } from "@/lib/billing";
import { useLumi } from "./academic-workspace";

const platforms = [
  { name: "Windows", icon: Monitor }, { name: "Android", icon: Smartphone },
  { name: "macOS", icon: Laptop }, { name: "Web", icon: Globe2 }, { name: "iOS", icon: Smartphone },
];

export function InstanceOverview({ subscription }: { subscription: Subscription }) {
  const { locale, t: workspace } = useLumi();
  const t = useTranslations("instanceOverview");
  const [deactivated, setDeactivated] = useState(false);
  const confirmation = useRef<HTMLDialogElement>(null);
  const status = subscriptionStatus(subscription);
  const available = subscription.can_access && !deactivated;
  const server = available ? subscription.server_url : null;
  const end = subscription.end_date ? displayDate(subscription.end_date, locale) : null;
  const name = subscription.workspace_label || subscription.instance_name;

  return (
    <div className="instance-overview">
      <section className="instance-summary" aria-label={t("instanceStatus")}>
        <header className="instance-summary-header">
          <div>
            <span className={`instance-indicator${available ? " is-available" : ""}`} role="status">
              {deactivated ? t("deactivated") : available ? t("accessible") : status === "active" ? t("unavailable") : statusLabel(locale, status)}
            </span>
            <h2>{name}</h2>
            <p>{subscription.product_name} · {planNameWithTerm(subscription.plan_name, locale, subscription.billing_cycle, subscription.is_trial)}</p>
            {subscription.instance_description && <p className="instance-description">{subscription.instance_description}</p>}
          </div>
          <div className="instance-summary-actions">
            {server && <a className="button small" href={server} target="_blank" rel="noreferrer">{t("openServer")}<ArrowUpRight size={15} aria-hidden="true" /></a>}
            <button type="button" className="button secondary small" disabled={status !== "active"} onClick={() => {
              if (deactivated) setDeactivated(false);
              else confirmation.current?.showModal();
            }}><Power size={15} aria-hidden="true" />{t(deactivated ? "reactivate" : "deactivate")}</button>
          </div>
        </header>
        <dl className="instance-metrics">
          <div>
            <dt><Activity size={16} aria-hidden="true" />{t("health")}</dt>
            <dd className={available ? "instance-healthy" : undefined}>{t(deactivated ? "offline" : available ? "operational" : "unavailable")}</dd>
          </div>
          <div>
            <dt><HardDrive size={16} aria-hidden="true" />{t("storage")}</dt>
            <dd>24 GB / 100 GB<meter min={0} max={100} value={24} aria-label={t("storage")} /></dd>
          </div>
          <div>
            <dt><MapPin size={16} aria-hidden="true" />{t("region")}</dt>
            <dd>{t("regionValue")}</dd>
          </div>
        </dl>
      </section>

      <section className="instance-tools" aria-labelledby="instance-platforms">
        <h2 id="instance-platforms">{t("platforms")}</h2>
        <ul className="instance-platforms">
          {platforms.map(({ name: platform, icon: Icon }) => {
            const ready = platform === "Web" && server;
            return <li key={platform}>
              {ready ? <a href={server} target="_blank" rel="noreferrer"><Icon size={20} aria-hidden="true" /><strong>{platform}</strong><span>{t("openBrowser")} <ArrowUpRight size={13} aria-hidden="true" /></span></a>
                : <div><Icon size={20} aria-hidden="true" /><strong>{platform}</strong><span>{t("unavailable")}</span></div>}
            </li>;
          })}
        </ul>
      </section>

      <section className="instance-tools" aria-labelledby="instance-exports">
        <h2 id="instance-exports">{t("exports")}</h2>
        <div>
          <div className="instance-export-options">
            <button type="button" className="button secondary small" disabled><Database size={16} aria-hidden="true" />{t("database")}</button>
            <button type="button" className="button secondary small" disabled><FileSpreadsheet size={16} aria-hidden="true" />{t("csv")}</button>
            {subscription.can_access && <a className="text-link" href={`/api/customer/subscriptions/${subscription.id}/export/`}>{t("subscriptionJson")}</a>}
          </div>
          <button type="button" className="text-button instance-export-more" disabled>{t("moreExport")}<ArrowRight size={15} aria-hidden="true" /></button>
        </div>
      </section>
      <p className="instance-preview-note">{t("previewNote")}</p>

      <dialog className="record-dialog instance-confirmation" ref={confirmation} aria-labelledby="deactivate-instance-title">
        <div className="dialog-heading"><h2 id="deactivate-instance-title">{t("confirmTitle")}</h2></div>
        <p>{t("confirmEffect")} {end ? t("confirmEnd", { end }) : t("confirmAnyEnd")}</p>
        <div className="dialog-actions">
          <button type="button" className="button secondary" autoFocus onClick={() => confirmation.current?.close()}>{workspace("cancel")}</button>
          <button type="button" className="button" onClick={() => { setDeactivated(true); confirmation.current?.close(); }}>{t("deactivate")}</button>
        </div>
      </dialog>
    </div>
  );
}

"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { FormEvent } from "react";
import { send, type RequestItem, type Subscription } from "@/lib/academic-api";
import { useLumi } from "./academic-workspace";
import { InstanceOverview } from "./instance-overview";
import { InstanceSubscription } from "./instance-subscription";

export type InstanceSection = "overview" | "settings" | "subscription";

export function InstanceWorkspace({
  subscription,
  pendingPlanChange,
  section,
  onSaved,
  onTransition,
}: {
  subscription: Subscription;
  pendingPlanChange?: RequestItem;
  section: InstanceSection;
  onSaved: () => Promise<void>;
  onTransition: (subscription: Subscription, action: string) => Promise<void>;
}) {
  const { locale, href, t, busy, run } = useLumi();
  const mm = locale === "mm";
  const path = "portal/instances/" + subscription.id;
  const tabs = [
    { id: "overview", label: t("overview") },
    { id: "settings", label: mm ? "ဆက်တင်များ" : "Settings" },
    { id: "subscription", label: mm ? "ဝန်ဆောင်မှုအစီအစဉ်" : "Subscription" },
  ];

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const label = new FormData(event.currentTarget).get("workspace_label");
    await run(async () => {
      await send("customer/subscriptions/" + subscription.id + "/settings", { workspace_label: label }, "PATCH");
      await onSaved();
    });
  }

  return (
    <div className="instance-workspace">
      <Link className="text-link" href={href("portal/instances")}><ArrowLeft size={16} />{t("services")}</Link>
      <nav className="instance-tabs" aria-label={mm ? "ERP ဝန်ဆောင်မှု မီနူး" : "Instance navigation"}>
        {tabs.map(tab => (
          <Link key={tab.id} href={href(path + (tab.id === "overview" ? "" : "/" + tab.id))} aria-current={section === tab.id ? "page" : undefined}>
            {tab.label}
          </Link>
        ))}
      </nav>

      {section === "overview" && <InstanceOverview key={subscription.id} subscription={subscription} />}

      {section === "settings" && (
        <form className="workspace-form" key={`${subscription.id}:${subscription.workspace_label}`} onSubmit={save}>
          <fieldset disabled={busy}>
            <label className="field">
              <span>{mm ? "ပြသမည့်အမည်" : "Display name"}</span>
              <input name="workspace_label" defaultValue={subscription.workspace_label || ""} placeholder={subscription.instance_name} maxLength={80} />
            </label>
            <p className="field-help">{mm ? "ဤအမည်ကို သင့်ပေါ်တယ်တွင်သာ ပြသပါမည်။" : "This name appears in your Lumi portal. Leave it blank to use the assigned instance name."}</p>
            <button className="button">{t("save")}</button>
          </fieldset>
        </form>
      )}

      {section === "subscription" && (
        <InstanceSubscription key={subscription.id} subscription={subscription} pendingPlanChange={pendingPlanChange} onSaved={onSaved} onTransition={onTransition} />
      )}
    </div>
  );
}

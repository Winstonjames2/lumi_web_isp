"use client";

import { useTranslations } from "next-intl";
import type { FormEvent } from "react";
import { companyProfileLimits, type CompanyProfileField, type User } from "@/lib/academic-api";
import { useLumi } from "../academic-workspace";

const companyFields = Object.keys(companyProfileLimits) as CompanyProfileField[];
const autocomplete: Partial<Record<CompanyProfileField, string>> = {
  company_website: "url", company_address: "street-address", company_city: "address-level2", company_country: "country-name",
};

export function CompanyProfile({ user, onSave }: { user: User; onSave: (event: FormEvent<HTMLFormElement>) => Promise<void> }) {
  const { t, busy } = useLumi();
  const copy = useTranslations("companyProfile");

  return (
    <form className="workspace-form company-profile" onSubmit={onSave}>
      <fieldset disabled={busy}>
        <section className="company-profile-section">
          <h2>{copy("contactDetails")}</h2>
          <div className="company-profile-grid">
            <label className="field"><span>{t("name")}</span><input name="name" defaultValue={user.name} required maxLength={120} autoComplete="name" /></label>
            <label className="field"><span>{t("phone")}</span><input name="phone" type="tel" defaultValue={user.phone} maxLength={40} autoComplete="tel" /></label>
            <label className="field"><span>{copy("accountEmail")}</span><input value={user.email} type="email" readOnly /></label>
          </div>
        </section>
        <section className="company-profile-section">
          <h2>{copy("companyDetails")}</h2>
          <div className="company-profile-grid">
            <label className="field"><span>{t("company")}</span><input name="company_name" defaultValue={user.company_name} required maxLength={180} autoComplete="organization" /></label>
            {companyFields.map(key => (
              <label className={`field${key === "company_address" ? " company-profile-address" : ""}`} key={key}>
                <span>{copy(key)}</span>
                {key === "company_address" ? (
                  <textarea name={key} defaultValue={user[key] ?? ""} maxLength={companyProfileLimits[key]} autoComplete={autocomplete[key]} rows={2} />
                ) : (
                  <input name={key} defaultValue={user[key] ?? ""} maxLength={companyProfileLimits[key]} autoComplete={autocomplete[key]} inputMode={key === "company_website" ? "url" : undefined} />
                )}
              </label>
            ))}
          </div>
        </section>
        <button className="button">{t("save")}</button>
      </fieldset>
    </form>
  );
}

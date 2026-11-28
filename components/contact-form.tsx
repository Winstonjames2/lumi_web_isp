"use client";

import { FormEvent, useState } from "react";
import { CircleCheck, Send } from "lucide-react";
import { postLead } from "@/lib/academic-api";
import { useLocale, useTranslations } from "next-intl";
import { CustomSelect } from "@/components/custom-select";

export function ContactForm() {
  const locale = useLocale();
  const language = locale as "en" | "mm";
  const t = useTranslations("contact");
  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const [interest, setInterest] = useState("trial");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("loading");
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    try {
      await postLead({
        name: String(form.get("name") || ""),
        company: String(form.get("company") || ""),
        email: String(form.get("email") || ""),
        phone: String(form.get("phone") || ""),
        preferred_language: language,
        interest: String(form.get("interest") || "demo"),
        message: String(form.get("message") || ""),
      });
      formElement.reset();
      setInterest("trial");
      setStatus("success");
    } catch {
      setStatus("error");
    }
  }

  return (
    <form
      id="demo-form"
      onSubmit={onSubmit}
      className="mt-10 grid gap-4 rounded-2xl border border-black/8 bg-white p-6 shadow-soft sm:grid-cols-2 fade-in-up fade-in-up-delay-2"
    >
      {(
        [
          ["name", t("name"), "text"],
          ["company", t("company"), "text"],
          ["email", t("email"), "email"],
          ["phone", t("phone"), "tel"],
        ] as const
      ).map(([name, label, type]) => (
        <label key={name} className="text-sm font-medium text-ink/75">
          {label}
          <input
            required={name !== "phone"}
            name={name}
            type={type}
            className="field-control mt-2"
          />
        </label>
      ))}
      <label className="text-sm font-medium text-ink/75 sm:col-span-2">
        {t("interest")}
        <CustomSelect
          name="interest"
          value={interest}
          onChange={setInterest}
          options={[
            { value: "trial", label: language === "mm" ? "ရက် ၆၀ အခမဲ့ trial" : "60-day free trial" },
            { value: "instance", label: language === "mm" ? "ERP စနစ် တပ်ဆင်ခြင်း" : "ERP setup" },
            { value: "support", label: language === "mm" ? "Support လုပ်ငန်းစဉ်" : "Support workflow" },
            { value: "implementation", label: language === "mm" ? "Implementation စီမံချက်ရေးဆွဲခြင်း" : "Implementation planning" },
          ]}
        />
      </label>
      <label className="text-sm font-medium text-ink/75 sm:col-span-2">
        {t("message")}
        <textarea
          required
          name="message"
          rows={5}
          className="field-control mt-2"
        />
      </label>
      <button
        disabled={status === "loading"}
        className="btn-glow inline-flex items-center justify-center gap-2 rounded-xl bg-lumi-red px-5 py-3 text-sm font-semibold text-white shadow-glow hover:bg-lumi-blue disabled:opacity-70 sm:col-span-2"
      >
        {status === "loading" ? t("sending") : t("send")}{" "}
        <Send className="h-4 w-4" />
      </button>
      <div role="status" aria-atomic="true" className={`sm:col-span-2 ${status === "success" ? "" : "sr-only"}`}>
        {status === "success" && (
          <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-4 text-emerald-950">
            <CircleCheck className="mt-0.5 size-5 shrink-0 text-emerald-700" aria-hidden="true" />
            <div><p className="font-semibold">{t("successTitle")}</p><p className="mt-1 text-sm leading-6">{t("success")}</p></div>
          </div>
        )}
      </div>
      {status === "error" ? (
        <p role="alert" className="text-sm font-medium text-lumi-red sm:col-span-2">
          {t("error")}
        </p>
      ) : null}
    </form>
  );
}

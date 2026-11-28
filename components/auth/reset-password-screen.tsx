"use client";

import { type FormEvent, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, CheckCircle, KeyRound, Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/routing";
import { PortalInput } from "@/components/customer-portal/shared";
import { dedupedFetch } from "@/lib/http/deduped-fetch";

export function ResetPasswordScreen() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tPortal = useTranslations("portal.customerPortal");
  const [status, setStatus] = useState<"idle" | "saving" | "success" | "error">(
    "idle",
  );
  const [message, setMessage] = useState("");
  const hasValidLink = searchParams.get("recovery") === "1";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!hasValidLink) return;

    const form = new FormData(event.currentTarget);
    const newPassword = String(form.get("new_password") || "");
    const confirmPassword = String(form.get("confirm_password") || "");
    setMessage("");

    if (newPassword.length < 8) {
      setStatus("error");
      setMessage(tPortal("inline.text174"));
      return;
    }
    if (newPassword !== confirmPassword) {
      setStatus("error");
      setMessage(tPortal("inline.text116"));
      return;
    }

    setStatus("saving");
    try {
      const response = await dedupedFetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          new_password: newPassword,
        }),
        skipDedupe: true,
      });
      const data = (await response.json().catch(() => ({}))) as {
        detail?: string;
      };
      if (!response.ok) {
        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : tPortal("inline.text175"),
        );
      }
      setStatus("success");
    } catch (error) {
      setStatus("error");
      setMessage(
        error instanceof Error ? error.message : tPortal("inline.text175"),
      );
    }
  }

  return (
    <main className="min-h-[calc(100vh-14rem)] bg-[#f3f6fa]">
      <section className="section-shell flex min-h-[640px] items-center justify-center py-8">
        <div className="w-full max-w-md rounded-2xl border border-black/8 bg-white p-6 shadow-soft fade-in-up">
          <button
            type="button"
            onClick={() => router.replace("/login")}
            className="inline-flex items-center gap-2 text-sm font-semibold text-ink/65 hover:text-lumi-red"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden />
            {tPortal("inline.text154")}
          </button>

          <div className="my-6 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-lumi-red/10">
              <KeyRound className="h-7 w-7 text-lumi-red" aria-hidden />
            </div>
            <h1 className="mt-4 text-2xl font-semibold text-ink">
              {tPortal("inline.text150")}
            </h1>
            <p className="mt-1.5 text-sm leading-6 text-ink/62">
              {hasValidLink
                ? tPortal("inline.text172")
                : tPortal("inline.text156")}
            </p>
          </div>

          {!hasValidLink ? (
            <button
              type="button"
              onClick={() => router.replace("/login")}
              className="btn-glow inline-flex w-full items-center justify-center rounded-xl bg-lumi-red px-5 py-3 text-sm font-semibold text-white shadow-glow hover:bg-lumi-blue"
            >
              {tPortal("inline.text154")}
            </button>
          ) : status === "success" ? (
            <div className="rounded-xl border border-lumi-green/20 bg-lumi-green/5 p-5 text-center">
              <CheckCircle className="mx-auto h-10 w-10 text-lumi-green" />
              <p className="mt-3 text-sm font-semibold text-ink">
                {tPortal("inline.text117")}
              </p>
              <button
                type="button"
                onClick={() => router.replace("/login")}
                className="btn-glow mt-5 inline-flex w-full items-center justify-center rounded-xl bg-lumi-red px-5 py-3 text-sm font-semibold text-white shadow-glow hover:bg-lumi-blue"
              >
                {tPortal("inline.text154")}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <PortalInput
                name="new_password"
                label={tPortal("inline.text145")}
                type="password"
                autoComplete="new-password"
              />
              <PortalInput
                name="confirm_password"
                label={tPortal("inline.text146")}
                type="password"
                autoComplete="new-password"
              />
              <button
                disabled={status === "saving"}
                className="btn-glow mt-1 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-lumi-red px-5 py-3 text-sm font-semibold text-white shadow-glow hover:bg-lumi-blue disabled:opacity-70"
              >
                {status === "saving" ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <KeyRound className="h-4 w-4" />
                )}
                {tPortal("inline.text173")}
              </button>
              {status === "error" && message ? (
                <p className="mt-3 text-sm font-medium text-lumi-red">{message}</p>
              ) : null}
            </form>
          )}
        </div>
      </section>
    </main>
  );
}

"use client";

import Image from "next/image";
import { FormEvent, useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle,
  Loader2,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { useRouter } from "@/i18n/routing";
import { useLocale, useTranslations } from "next-intl";
import { PortalInput } from "@/components/customer-portal/shared";
import { dedupedFetch } from "@/lib/http/deduped-fetch";
import { LUMI_AUTH_CHANGED_EVENT } from "@/lib/customer-session";
import { normalizeRole } from "@/lib/roles";

export function AuthScreen({
  initialMode,
}: {
  initialMode: "login" | "register";
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const locale = useLocale();
  const t = useTranslations("portal");
  const tPortal = useTranslations("portal.customerPortal");
  const tCheckout = useTranslations("checkout");
  const [mode, setMode] = useState<"login" | "register">(initialMode);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [forgotStatus, setForgotStatus] = useState<
    "idle" | "sending" | "sent" | "error"
  >("idle");
  const [forgotMessage, setForgotMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "saving" | "error">(
    "idle",
  );
  const [message, setMessage] = useState("");
  function safeReturnPath(raw: string | null): string | null {
    if (!raw || !raw.startsWith("/") || raw.startsWith("//") || /[\\\u0000-\u001f]/.test(raw)) return null;
    return raw;
  }

  const returnUrl = safeReturnPath(searchParams.get("returnUrl"));

  function authPath(mode: "login" | "register"): string {
    const path = mode === "login" ? "/login" : "/register";
    return returnUrl ? `${path}?returnUrl=${encodeURIComponent(returnUrl)}` : path;
  }

  useEffect(() => {
    // Strip credentials from URL to prevent accidental leakage (e.g. from bad redirects or bookmarks)
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      if (url.searchParams.has("password") || url.searchParams.has("email")) {
        url.searchParams.delete("password");
        url.searchParams.delete("email");
        window.history.replaceState({}, "", url.pathname + url.search);
      }
    }
  }, []);

  async function handleAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("saving");
    setMessage("");
    const form = new FormData(event.currentTarget);
    const payload = {
      email: String(form.get("email") || ""),
      password: String(form.get("password") || ""),
      rememberMe: form.get("rememberMe") === "on",
    };
    const passwordConfirmation = String(form.get("password_confirmation") || "");

    // Client-side validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(payload.email)) {
      setMessage(tPortal("inline.text024") || "Please enter a valid email address.");
      setStatus("error");
      return;
    }

    if (mode === "register" && payload.password.length < 8) {
      setMessage("Password must be at least 8 characters long.");
      setStatus("error");
      return;
    }

    if (mode === "register" && /^\d+$/.test(payload.password)) {
      setMessage("Password cannot contain only numbers.");
      setStatus("error");
      return;
    }

    if (mode === "register" && payload.password !== passwordConfirmation) {
      setMessage(tPortal("inline.text116"));
      setStatus("error");
      return;
    }

    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const body =
        mode === "login"
          ? payload
          : {
              ...payload,
              name: String(form.get("name") || ""),
              company_name: String(form.get("company_name") || ""),
              phone: String(form.get("phone") || ""),
            };
      const authRes = await dedupedFetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(body),
        skipDedupe: true,
      });
      const data = (await authRes.json().catch(() => ({}))) as {
        detail?: string;
        user?: { role?: string };
      };
      if (!authRes.ok) {
        setMessage(typeof data.detail === "string" ? data.detail : tPortal("inline.text002"));
        setStatus("error");
        return;
      }
      window.dispatchEvent(new Event(LUMI_AUTH_CHANGED_EVENT));
      const nr = normalizeRole(data.user?.role);

      if (nr === "admin") {
        router.replace("/admin");
      } else if (returnUrl) {
        router.replace(returnUrl as any);
      } else {
        router.replace("/portal");
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : tPortal("inline.text002"));
      setStatus("error");
    }
  }

  async function handleForgotPassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get("forgot_email") || "");
    setForgotStatus("sending");
    setForgotMessage("");
    try {
      const response = await dedupedFetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, locale }),
        skipDedupe: true,
      });
      const data = (await response.json().catch(() => ({}))) as {
        detail?: string;
      };
      if (!response.ok) {
        throw new Error(
          typeof data.detail === "string" ? data.detail : "Unable to request a password reset. Please try again.",
        );
      }
      setForgotStatus("sent");
    } catch (error) {
      setForgotStatus("error");
      setForgotMessage(
        error instanceof Error ? error.message : "Unable to request a password reset. Please try again.",
      );
    }
  }

  if (showForgotPassword) {
    return (
      <main className="min-h-[calc(100vh-14rem)] bg-[#f3f6fa]">
        <section className="section-shell flex min-h-[640px] items-center justify-center py-8">
          <div className="w-full max-w-md rounded-2xl border border-black/8 bg-white p-6 shadow-soft fade-in-up">
            <div className="mb-4 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  setShowForgotPassword(false);
                  setForgotStatus("idle");
                  setForgotMessage("");
                }}
                className="inline-flex items-center gap-2 text-sm font-semibold text-ink/65 hover:text-lumi-red"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden />
                {tPortal("inline.text028")}
              </button>
            </div>

            <div className="mb-6 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-lumi-red/10">
                <Mail className="h-7 w-7 text-lumi-red" />
              </div>
              <h1 className="mt-4 text-2xl font-semibold text-ink">{tPortal("inline.text150")}</h1>
              <p className="mt-1.5 text-sm leading-6 text-ink/62">{tPortal("inline.text151")}</p>
            </div>

            {forgotStatus === "sent" ? (
              <div className="rounded-xl border border-lumi-green/20 bg-lumi-green/5 p-5 text-center">
                <CheckCircle className="mx-auto h-10 w-10 text-lumi-green" />
                <p className="mt-3 text-sm font-semibold text-ink">{tPortal("inline.text152")}</p>
                <p className="mt-1.5 text-xs leading-5 text-ink/60">{tPortal("inline.text153")}</p>
                <button
                  type="button"
                  onClick={() => {
                    setShowForgotPassword(false);
                    setForgotStatus("idle");
                    setForgotMessage("");
                  }}
                  className="btn-glow mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-lumi-red px-5 py-3 text-sm font-semibold text-white shadow-glow hover:bg-lumi-blue"
                >
                  {tPortal("inline.text154")}
                </button>
              </div>
            ) : (
              <form onSubmit={handleForgotPassword}>
                <PortalInput
                  name="forgot_email"
                  label={t("email")}
                  type="email"
                  placeholder={tPortal("inline.text024")}
                  autoComplete="email"
                />
                <button
                  disabled={forgotStatus === "sending"}
                  className="btn-glow mt-1 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-lumi-red px-5 py-3 text-sm font-semibold text-white shadow-glow hover:bg-lumi-blue disabled:opacity-70"
                >
                  {forgotStatus === "sending" ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Mail className="h-4 w-4" />
                  )}
                  {tPortal("inline.text155")}
                </button>
                {forgotStatus === "error" && forgotMessage ? (
                  <p className="mt-3 text-sm font-medium text-lumi-red">{forgotMessage}</p>
                ) : null}
              </form>
            )}
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-[calc(100vh-14rem)] bg-[#f3f6fa]">
      <section className="section-shell flex flex-col min-h-[640px] items-center justify-center py-8">
        <div className="w-full max-w-md rounded-2xl border border-black/8 bg-white p-6 shadow-soft fade-in-up">
          <Image
            src="/lumi-logo.png"
            alt="Logo"
            width={120}
            height={120}
            className="mx-auto mt-3 mb-5"
            loading="eager"
          />
          <div className="mb-5 grid grid-cols-2 rounded-xl border border-black/8 bg-[#f7f9fb] p-1 text-sm font-semibold">
            {(["login", "register"] as const).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => {
                  setMode(item);
                  router.replace(authPath(item) as any);
                }}
                className={`rounded-lg px-3 py-2 capitalize transition-all duration-200 ${mode === item ? "bg-white text-lumi-red shadow-sm" : "text-ink/65"}`}
              >
                {item === "login" ? tPortal("inline.text023") : t("register")}
              </button>
            ))}
          </div>
          {returnUrl ? (
            <p className="mb-5 rounded-xl border border-lumi-red/15 bg-lumi-red/[0.045] px-3 py-2 text-sm font-medium leading-5 text-ink/75">
              {tCheckout("loginRequired")}
            </p>
          ) : null}
          <form onSubmit={handleAuth}>
            {mode === "register" ? (
              <>
                <PortalInput name="name" label={t("fullName")} />
                <PortalInput name="company_name" label={t("company")} />
                <PortalInput name="phone" label={t("phone")} required={false} />
              </>
            ) : null}
            <PortalInput
              name="email"
              label={t("email")}
              type="email"
              placeholder={tPortal("inline.text024")}
              autoComplete="email"
            />
            <PortalInput
              name="password"
              label={t("password")}
              type="password"
              placeholder={tPortal("inline.text025")}
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              minLength={mode === "register" ? 8 : undefined}
            />
            {mode === "register" ? (
              <>
                <p className="-mt-2 mb-4 text-xs leading-5 text-ink/55">
                  {tPortal("inline.text174")} Avoid common passwords, your name, and your email address.
                </p>
                <PortalInput
                  name="password_confirmation"
                  label={tPortal("inline.text146")}
                  type="password"
                  autoComplete="new-password"
                  minLength={8}
                />
              </>
            ) : null}
            {mode === "login" ? (
              <div className="mb-4 flex items-center justify-between gap-4 text-sm">
                <label className="flex items-center gap-2 text-ink/68">
                  <input name="rememberMe" type="checkbox" defaultChecked className="h-4 w-4 accent-lumi-red" />
                  {tPortal("inline.text026")}
                </label>
                <button
                  type="button"
                  onClick={() => setShowForgotPassword(true)}
                  className="font-semibold text-lumi-red hover:text-lumi-blue"
                >
                  {tPortal("inline.text027")}
                </button>
              </div>
            ) : (
              <div className="mb-4" />
            )}
            <button
              disabled={status === "saving" || status === "loading"}
              className="btn-glow inline-flex w-full items-center justify-center gap-2 rounded-xl bg-lumi-red px-5 py-3 text-sm font-semibold text-white shadow-glow hover:bg-lumi-blue disabled:opacity-70"
            >
              {status === "saving" || status === "loading" ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ShieldCheck className="h-4 w-4" />
              )}
              {mode === "login" ? tPortal("inline.text028") : t("registerButton")}
            </button>
          </form>
          {message ? (
            <p role={status === "error" ? "alert" : "status"} className={"mt-4 text-sm font-medium " + (status === "error" ? "text-lumi-red" : "text-lumi-green")}>
              {message}
            </p>
          ) : null}
        </div>
      </section>
    </main>
  );
}

import { getLocale, getTranslations } from "next-intl/server";
import { NotFoundActions } from "@/components/not-found-actions";

export default async function NotFound() {
  const [locale, t] = await Promise.all([getLocale(), getTranslations("notFound")]);

  return (
    <main className="enterprise-band grid min-h-[64svh] place-items-center border-b border-ink/10">
      <div className="section-shell flex flex-col items-center py-12 text-center motion-safe:animate-[toast-enter_250ms_ease-out] sm:py-16">
        <p aria-hidden="true" className="gradient-text not-found-code text-[clamp(5.25rem,14vw,9rem)] leading-none font-bold tracking-[-0.075em]">404</p>
        <h1 className="mt-1 text-3xl leading-tight font-semibold tracking-tight text-ink sm:text-5xl">
          <span className="sr-only">404. </span>{t("title")}
        </h1>
        <p className="mt-3 max-w-md text-base leading-7 text-ink/70">{t("body")}</p>
        <NotFoundActions homeHref={`/${locale}`} backLabel={t("back")} homeLabel={t("home")} />
      </div>
    </main>
  );
}

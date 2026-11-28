import type { Metadata } from "next";
import { ArrowRight, BarChart3, Headset, Mail, MapPin, Phone, Route, ShieldCheck } from "lucide-react";
import { getTranslations } from "next-intl/server";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { AboutHeroPanel } from "@/components/about/about-hero-panel";
import { Link } from "@/i18n/routing";
import { ENQUIRY_EMAIL, SUPPORT_EMAIL } from "@/lib/contact";
import { buildPageMetadata } from "@/lib/seo";

type PageProps = {
  params: Promise<{ locale: string }>;
};

const services = [
  { key: "control", icon: Route },
  { key: "setup", icon: ShieldCheck },
  { key: "portal", icon: Headset },
  { key: "reporting", icon: BarChart3 },
] as const;

const rolloutSteps = ["discover", "design", "launch"] as const;

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const isMyanmar = locale === "mm";

  const title = isMyanmar
    ? "Lumi Compass အကြောင်း — မြန်မာ့ ERP ဆော့ဖ်ဝဲကုမ္ပဏီ"
    : "About Lumi Compass — Myanmar ERP & Logistics Software Company";
  const description = isMyanmar
    ? "Twin Brothers Management System မှ ဖန်တီးထားသော Lumi Compass အကြောင်းကို လေ့လာပါ။ မြန်မာ SME များအတွက် enterprise-grade ERP ဆော့ဖ်ဝဲ ပေးအပ်ပါသည်။"
    : "Learn about Lumi Compass by Twin Brothers Management System. We build enterprise-grade ERP software for Myanmar SMEs — logistics, warehouse, fleet, and business operations.";

  return buildPageMetadata({
    locale: isMyanmar ? "mm" : "en",
    title,
    description,
    path: "/about",
  });
}

function ContactTile({
  icon: Icon,
  label,
  children,
}: {
  icon: LucideIcon;
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="min-w-0 rounded-2xl border border-black/8 bg-white p-5 shadow-sm">
      <dt className="text-sm font-medium text-ink/65">
        <Icon aria-hidden="true" className="mb-3 h-5 w-5 text-lumi-red" />
        {label}
      </dt>
      <dd className="mt-1 grid gap-1 wrap-break-word text-sm font-semibold text-ink">{children}</dd>
    </div>
  );
}

export default async function AboutPage({ params }: PageProps) {
  const { locale } = await params;
  const t = await getTranslations("AboutPage");

  return (
    <main className={`overflow-x-hidden bg-white ${locale === "mm" ? "myanmar-text" : ""}`}>
      <section aria-labelledby="about-title" className="bg-paper">
        <div className="section-shell py-8 sm:py-14 lg:py-16">
          <div className="grid items-end gap-5 lg:grid-cols-[1fr_auto]">
            <div>
              <p className="text-sm font-semibold text-lumi-blue">{t("eyebrow")}</p>
              <h1 id="about-title" className="mt-3 text-3xl font-semibold tracking-tight text-ink sm:text-5xl">
                {t("title")}
              </h1>
              <p className="mt-3 max-w-2xl leading-relaxed text-ink/70 sm:text-lg">{t("body")}</p>
            </div>
            <div>
              <Link
                href="/features"
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-lumi-red px-5 py-3 text-sm font-semibold text-white shadow-glow hover:bg-lumi-blue focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lumi-blue"
              >
                {t("secondaryCta")}
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
            </div>
          </div>
          <AboutHeroPanel />
        </div>
      </section>

      <section aria-labelledby="about-services-title" className="border-y border-black/8 bg-[#f7f9fb]">
        <div className="section-shell py-12 sm:py-16">
          <h2 id="about-services-title" className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            {t("whatTitle")}
          </h2>
          <dl className="mt-6 grid gap-x-12 sm:grid-cols-2">
            {services.map(({ key, icon: Icon }) => (
              <div key={key} className="border-t border-black/10 py-5">
                <dt className="flex items-start gap-3 font-semibold text-ink">
                  <Icon className="mt-0.5 h-5 w-5 shrink-0 text-lumi-red" aria-hidden="true" />
                  {t(`services.${key}.title`)}
                </dt>
                <dd className="mt-1.5 max-w-lg pl-8 text-sm leading-relaxed text-ink/70">{t(`services.${key}.body`)}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section aria-labelledby="about-process-title" className="section-shell py-12 sm:py-16">
        <h2 id="about-process-title" className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
          {t("processTitle")}
        </h2>
        <p className="mt-3 max-w-2xl leading-relaxed text-ink/70">{t("processBody")}</p>
        <ol className="mt-6 grid gap-x-8 sm:grid-cols-3">
          {rolloutSteps.map((key) => (
            <li key={key} className="border-t border-black/10 py-5">
              <h3 className="font-semibold text-ink">{t(`process.${key}.title`)}</h3>
              <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-ink/70">{t(`process.${key}.body`)}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="about-contact-title" className="border-y border-black/8 bg-white">
        <div className="section-shell grid gap-8 py-16 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div>
            <h2 id="about-contact-title" className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              {t("contactTitle")}
            </h2>
            <p className="mt-4 max-w-lg leading-7 text-ink/68">{t("contactBody")}</p>
            <Link
              href="/contact"
              className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl bg-lumi-red px-5 py-3 text-sm font-semibold text-white shadow-glow hover:bg-lumi-blue focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lumi-blue"
            >
              {t("primaryCta")} <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>
          <dl className="grid gap-4 sm:grid-cols-2">
            <ContactTile icon={Phone} label={t("contact.phone")}>
              <a className="underline-offset-4 hover:underline" href="tel:+959441499934">+95 9441499934</a>
              <a className="underline-offset-4 hover:underline" href="tel:+60174352181">+60 174352181</a>
            </ContactTile>
            <ContactTile icon={Mail} label={t("contact.enquiries")}>
              <a className="underline-offset-4 hover:underline" href={"mailto:" + ENQUIRY_EMAIL}>{ENQUIRY_EMAIL}</a>
            </ContactTile>
            <ContactTile icon={Headset} label={t("contact.support")}>
              <a className="underline-offset-4 hover:underline" href={"mailto:" + SUPPORT_EMAIL}>{SUPPORT_EMAIL}</a>
            </ContactTile>
            <ContactTile icon={MapPin} label={t("contact.location")}>
              {t("contact.city")}
            </ContactTile>
          </dl>
        </div>
      </section>
    </main>
  );
}

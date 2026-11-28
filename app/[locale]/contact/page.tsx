import { ContactForm } from "@/components/contact-form";
import { Clock3, Mail, ShieldCheck, Sparkles } from "lucide-react";
import { AnimatedBackground } from "@/components/animated-background";
import { getTranslations } from "next-intl/server";
import type { Metadata } from "next";
import { SUPPORT_EMAIL } from "@/lib/contact";
import { buildPageMetadata } from "@/lib/seo";

type PageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const isMyanmar = locale === "mm";

  const title = isMyanmar
    ? "ဆက်သွယ်ရန် — Lumi Compass ERP အတွက် အကူအညီရယူပါ"
    : "Contact Us — Get Started with Lumi Compass ERP";
  const description = isMyanmar
    ? "Lumi Compass ERP ဆော့ဖ်ဝဲအတွက် ဆက်သွယ်မေးမြန်းပါ။ အခမဲ့ အကြံပေးခြင်း၊ demo ပြသခြင်း၊ နှင့် သင့်လုပ်ငန်းအတွက် ERP ဖြေရှင်းချက်များ ရယူပါ။"
    : "Contact Lumi Compass for ERP software inquiries. Get a free consultation, product demo, and tailored ERP solutions for your Myanmar business.";

  return buildPageMetadata({
    locale: locale as "en" | "mm",
    title,
    description,
    path: "/contact",
  });
}

export default async function ContactPage({ params }: PageProps) {
  const { locale } = await params;
  const t = await getTranslations("contactPage");

  return (
    <main className={`bg-paper ${locale === "mm" ? "myanmar-text" : ""}`}>
      <section className="enterprise-band border-b border-black/8 relative overflow-hidden">
        <AnimatedBackground variant="subtle" />
        <div className="section-shell relative z-10 grid gap-10 py-16 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="max-w-3xl fade-in-up">
            <p className="text-xl font-semibold uppercase tracking-wide text-lumi-red">
              {t("eyebrow")}
            </p>
            <h1
              className={`mt-2 font-semibold text-ink ${locale === "mm" ? "text-3xl sm:text-1xl" : "text-4xl sm:text-2xl"}`}
            >
              {t("title")}
            </h1>
            <p className="mt-4 text-lg leading-8 text-ink/70">{t("body")}</p>
            <div className="mt-7 glass-card rounded-2xl border border-lumi-red/15 p-5">
              <div className="flex gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-lumi-red/10 text-lumi-red">
                  <Sparkles className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-semibold text-ink">
                    {t("trialCardTitle")}
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-ink/65">
                    {t("trialCardBody")}
                  </p>
                </div>
              </div>
            </div>
            <div className="mt-8 grid gap-3 text-sm text-ink/70">
              {(
                [
                  [t("points.consultation"), ShieldCheck],
                  [t("points.planning"), Clock3],
                  [t("points.setup"), ShieldCheck],
                ] as const
              ).map((item) => (
                <div
                  key={item[0] as string}
                  className="glass-card flex items-center gap-3 rounded-xl border-l-2 border-lumi-red px-4 py-3 font-medium"
                >
                  {(() => {
                    const Icon = item[1] as typeof ShieldCheck;
                    return <Icon className="h-4 w-4 text-lumi-red" />;
                  })()}
                  {item[0] as string}
                </div>
              ))}
            </div>
            <div className="mt-5 flex gap-4 rounded-2xl border border-lumi-blue/15 bg-lumi-blue/5 p-5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-lumi-blue/10 text-lumi-blue">
                <Mail className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-semibold text-ink">{t("supportTitle")}</h2>
                <p className="mt-2 text-sm leading-6 text-ink/65">
                  {t("supportBody")}
                </p>
                <a
                  className="mt-3 inline-flex text-sm font-semibold text-lumi-blue underline-offset-4 hover:underline"
                  href={`mailto:${SUPPORT_EMAIL}`}
                >
                  {SUPPORT_EMAIL}
                </a>
              </div>
            </div>
          </div>
          <ContactForm />
        </div>
      </section>
    </main>
  );
}

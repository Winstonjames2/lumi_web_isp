import { getPublicInsightsPaginated } from "@/lib/api";
import { InsightsList } from "./insights-list";
import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";

type PageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const isMyanmar = locale === "mm";

  const title = isMyanmar
    ? "ERP ဆောင်းပါးများ — လက်တွေ့ လမ်းညွှန်များနှင့် လုပ်ငန်းသုံး အကြံပြုချက်များ"
    : "ERP Insights — Business and Operations for Myanmar SMEs";
  const description = isMyanmar
    ? "ERP စီမံတပ်ဆင်ခြင်း၊ workflow တိုးတက်ရေး၊ logistics အကြံပြုချက်များနှင့် Lumi Compass ဆိုင်ရာ ဆောင်းပါးများကို ဖတ်ရှုပါ။"
    : "Read practical ERP insights on implementation, workflow optimization, logistics tips, and business operations guides from Lumi Compass.";

  return buildPageMetadata({
    locale: locale as "en" | "mm",
    title,
    description,
    path: "/blog",
  });
}

export default async function BlogPage({ params }: PageProps) {
  const { locale } = await params;
  const language = locale;
  const { insights, hasMore } = await getPublicInsightsPaginated(
    language as any,
    1,
    25,
  );

  return (
    <main className={`bg-paper ${language === "mm" ? "myanmar-text" : ""}`}>
      <section className="enterprise-band border-b border-black/8">
        <div className="section-shell py-8 sm:py-12">
          <h1
            className={`mt-2 max-w-3xl font-semibold text-lumi-red ${language === "mm" ? "text-3xl sm:text-4xl" : "text-4xl sm:text-5xl"}`}
          >
            {language === "mm" ? "ဆောင်းပါးများ" : "Insights"}
          </h1>
          <p className="mt-4 max-w-2xl text-lg leading-8 text-ink/70">
            {language === "mm"
              ? "Rollout ပြင်ဆင်မှု၊ workflow တိုးတက်ရေး၊ customer experience နှင့် training ဆိုင်ရာ အသုံးဝင်သော ဆောင်းပါးများကို တစ်နေရာတည်းတွင် ဖတ်ရှုနိုင်သည်။"
              : "Browse focused write-ups on rollout readiness, workflow quality, customer experience, and practical training."}
          </p>
        </div>
      </section>

      <section className="section-shell py-14">
        <InsightsList
          initialInsights={insights}
          initialHasMore={hasMore}
          language={language}
        />
      </section>
    </main>
  );
}

import Image from "next/image";
import { ArrowRight, ArrowUpRight, Banknote, Boxes, ClipboardCheck, FileText, MapPin, PackageCheck, Route, Truck, Users, Wallet } from "lucide-react";
import { Suspense } from "react";
import { Link } from "@/i18n/routing";
import type { Language } from "@/lib/content";
import { PRODUCT_PRICING_SECTION_ID } from "@/lib/product-checkout";
import { ProductDetailScrollHandler } from "./product-detail-scroll";
import { industryCopy, trialFaq } from "./products/industry-copy";
import { DynamicPricingSection } from "./sections/dynamic-pricing-section";
import { FAQSection } from "./sections/faq-section";
import { ScrollToPricingLink } from "./sections/scroll-to-pricing-link";
import type { ProductDetailDynamicData, ProductDetailStaticContent } from "./types";

const presentations = {
  "warehouse-plus": {
    theme: "warehouse",
    image: "/imgs/products/warehouse.jpg",
    alt: "Stock racks inside a warehouse",
    icon: Boxes,
    heading: ["From the loading dock to the stock count", "ကုန်လက်ခံခြင်းမှ စာရင်းရေတွက်ခြင်းအထိ"],
    workflows: [
      { icon: Boxes, title: ["Stock by location", "နေရာအလိုက် ကုန်လက်ကျန်"], description: ["See what is available at each warehouse, branch, and bin.", "ဂိုဒေါင်နှင့် ဆိုင်ခွဲအလိုက် ကုန်လက်ကျန်ကို ကြည့်ပါ။"] },
      { icon: Truck, title: ["Branch transfers", "ဆိုင်ခွဲကြား ကုန်ရွှေ့ပြောင်းမှု"], description: ["Record dispatch and receipt as stock moves between sites.", "နေရာတစ်ခုမှ တစ်ခုသို့ ကုန်ထုတ်ပို့ခြင်းနှင့် လက်ခံခြင်းကို မှတ်တမ်းတင်ပါ။"] },
      { icon: ClipboardCheck, title: ["Cycle counts", "အလှည့်ကျ ကုန်ရေတွက်ခြင်း"], description: ["Compare physical counts with the expected balance.", "ရေတွက်ရရှိသည့် ပမာဏကို စာရင်းလက်ကျန်နှင့် တိုက်ဆိုင်စစ်ဆေးပါ။"] },
    ],
  },
  "fleet-tracking": {
    theme: "fleet",
    image: "/imgs/products/fleet.jpg",
    alt: "Freight truck on the road",
    icon: Route,
    heading: ["Follow each trip from dispatch to arrival", "ခရီးစဉ်အစမှ အဆုံးအထိ စောင့်ကြည့်ပါ"],
    workflows: [
      { icon: Route, title: ["Plan the route", "လမ်းကြောင်း စီစဉ်ပါ"], description: ["Assign a vehicle, driver, and planned stops.", "ယာဉ်၊ ယာဉ်မောင်းနှင့် ရပ်နားမည့်နေရာများကို သတ်မှတ်ပါ။"] },
      { icon: MapPin, title: ["Track milestones", "ခရီးစဉ်အခြေအနေ"], description: ["Record departures, arrivals, and delivery delays.", "ထွက်ခွာချိန်၊ ရောက်ရှိချိန်နှင့် နောက်ကျမှုများကို မှတ်တမ်းတင်ပါ။"] },
      { icon: Truck, title: ["Review the fleet", "ယာဉ်စာရင်း စစ်ဆေးပါ"], description: ["Check mileage and service dates before the next dispatch.", "နောက်ခရီးစဉ်မတိုင်မီ ခရီးအကွာအဝေးနှင့် ပြုပြင်ထိန်းသိမ်းမည့်ရက်ကို စစ်ဆေးပါ။"] },
    ],
  },
  "hr-payroll": {
    theme: "people",
    image: "/imgs/products/people.jpg",
    alt: "Coworkers collaborating in an office",
    icon: Users,
    heading: ["The steps leading to payroll review", "လစာစာရင်း စစ်ဆေးရန် လုပ်ငန်းစဉ်များ"],
    workflows: [
      { icon: Users, title: ["Employee records", "ဝန်ထမ်းမှတ်တမ်း"], description: ["Keep department and employment information together.", "ဝန်ထမ်းနှင့် ဌာနဆိုင်ရာ အချက်အလက်များကို တစ်နေရာတည်းတွင် ထားပါ။"] },
      { icon: ClipboardCheck, title: ["Attendance and leave", "တက်ရောက်မှုနှင့် ခွင့်"], description: ["Review attendance exceptions and approved leave.", "တက်ရောက်မှု ကွာဟချက်နှင့် အတည်ပြုထားသော ခွင့်များကို စစ်ဆေးပါ။"] },
      { icon: Wallet, title: ["Payroll review", "လစာစာရင်း စစ်ဆေးမှု"], description: ["Review the draft salary summary in MMK before sharing it with finance.", "ဘဏ္ဍာရေးအဖွဲ့ထံ မပို့မီ မြန်မာကျပ်ဖြင့် လစာမူကြမ်းကို စစ်ဆေးပါ။"] },
    ],
  },
  "financial-suite": {
    theme: "finance",
    image: "/imgs/products/finance.jpg",
    alt: "Financial records and a calculator at a desk",
    icon: Banknote,
    heading: ["From invoices to the month-end close", "ငွေတောင်းခံလွှာမှ လကုန်စာရင်းပိတ်ခြင်းအထိ"],
    workflows: [
      { icon: FileText, title: ["Sales and receipts", "ရောင်းချမှုနှင့် ငွေလက်ခံမှု"], description: ["Record sales invoices and apply payments in MMK.", "ရောင်းချမှု ငွေတောင်းခံလွှာနှင့် ပေးချေငွေကို မြန်မာကျပ်ဖြင့် မှတ်တမ်းတင်ပါ။"] },
      { icon: Banknote, title: ["Supplier balances", "ပေးသွင်းသူထံ ပေးရန်ငွေ"], description: ["Track outstanding bills and review when payments are due.", "ကျန်ရှိသော ငွေတောင်းခံလွှာများနှင့် ငွေပေးရမည့်ရက်ကို စစ်ဆေးပါ။"] },
      { icon: PackageCheck, title: ["Period-end reporting", "ကာလကုန် စာရင်းအစီရင်ခံမှု"], description: ["Review remaining balances before closing the period.", "ကာလကုန်စာရင်းမပိတ်မီ ကျန်ငွေများကို စစ်ဆေးပါ။"] },
    ],
  },
};

export function IndustryProductPage({ product, locale, pricing }: {
  product: ProductDetailDynamicData;
  locale: Language;
  pricing: ProductDetailStaticContent["pricing"];
}) {
  const content = Object.hasOwn(presentations, product.slug)
    ? presentations[product.slug as keyof typeof presentations]
    : undefined;
  const copy = Object.hasOwn(industryCopy, product.slug) ? industryCopy[product.slug as keyof typeof industryCopy] : undefined;
  const mm = locale === "mm";
  const languageIndex = mm ? 1 : 0;
  const Icon = content?.icon;

  return (
    <main className={`industry-product industry-product-${content?.theme ?? "general"} bg-white ${mm ? "myanmar-text" : ""}`}>
      <Suspense fallback={null}><ProductDetailScrollHandler /></Suspense>
      <section className={`industry-hero industry-${content?.theme ?? "general"}`}>
        {content && <div className="industry-photo"><Image src={content.image} alt={content.alt} fill sizes={content.theme === "warehouse" || content.theme === "people" ? "100vw" : "(min-width: 768px) 60vw, 100vw"} priority /></div>}
        <div className="industry-intro motion-safe:animate-fade-in-up">
          <p className="industry-category">{Icon && <Icon size={19} aria-hidden="true" />}{product.category}</p>
          <h1>{product.name}</h1>
          {product.tagline && <p className="industry-tagline">{product.tagline}</p>}
          <p className="industry-summary">{product.summary}</p>
          <div className="industry-actions">
            <ScrollToPricingLink slug={product.slug} label={mm ? "အစီအစဉ်များ နှိုင်းယှဉ်ရန်" : "Compare plans"} className="industry-primary" />
            <Link href="/contact" className="industry-contact">{mm ? "Lumi နှင့် ဆွေးနွေးရန်" : "Talk to Lumi"}<ArrowUpRight size={16} aria-hidden="true" /></Link>
          </div>
        </div>
      </section>

      {content && <nav className="industry-anchor-bar" aria-label={mm ? "ထုတ်ကုန် မီနူး" : "On this product page"}>
        <div className="section-shell">
          <a href="#workflow">{mm ? "လုပ်ငန်းစဉ်" : "How it works"}</a>
          <a href="#trial-workflow">{mm ? "စမ်းသပ်ရန်" : "What to try"}</a>
          <a href={`#${PRODUCT_PRICING_SECTION_ID}`}>{mm ? "အစီအစဉ်များ" : "Plans"}</a>
          <a href="#product-faq">{mm ? "မေးလေ့ရှိသော မေးခွန်းများ" : "FAQ"}</a>
        </div>
      </nav>}

      {(content || product.description) && (
        <section id="workflow" className="section-shell industry-details">
          <div className="industry-details-copy">
            <h2>{content?.heading[languageIndex] ?? (mm ? "ဝန်ဆောင်မှုအကြောင်း" : "About this service")}</h2>
            {copy && <p className="industry-audience">{copy.audience[languageIndex]}.</p>}
            {product.description && product.description !== product.summary && <p>{product.description}</p>}
            <Link href="/manual" className="industry-guide">{mm ? "လမ်းညွှန်များ ဖတ်ရန်" : "Read the ERP guides"}<ArrowRight size={16} /></Link>
          </div>
          {content && <ol className="industry-workflow">
            {content.workflows.map(({ icon: WorkflowIcon, title, description }) => (
              <li key={title[0]}>
                <WorkflowIcon size={22} aria-hidden="true" />
                <div><h3>{title[languageIndex]}</h3><p>{description[languageIndex]}</p></div>
              </li>
            ))}
          </ol>}
        </section>
      )}

      {copy && <section id="trial-workflow" className="industry-story">
        <div className="section-shell industry-story-inner">
          <div>
            <p className="industry-story-label">{mm ? "လုပ်ငန်းစဉ် နမူနာ" : "A workflow to try"}</p>
            <h2>{copy.promise[languageIndex]}</h2>
          </div>
          <div>
            <p>{copy.scenario[languageIndex]}</p>
            <p>{copy.evaluate[languageIndex]}</p>
          </div>
        </div>
      </section>}

      <DynamicPricingSection
        product={product}
        pricing={{ ...pricing, title: mm ? `${product.name} အစီအစဉ်များ` : `Plans for ${product.name}` }}
        startTrialLabel={mm ? "အခမဲ့ စမ်းသပ်ရန်" : "Start Free Trial"}
        locale={locale}
      />
      {copy && <>
        <FAQSection eyebrow="FAQ" title={mm ? "မေးလေ့ရှိသော မေးခွန်းများ" : `Questions about ${product.name}`}
          items={[...copy.faq, trialFaq].map(item => ({ question: item.question[languageIndex], answer: item.answer[languageIndex] }))} />
        <section className="industry-close">
          <div className="section-shell industry-close-inner">
            <div>
              <h2>{copy.callToAction[languageIndex]}</h2>
              <p>{mm ? "အခမဲ့ စမ်းသပ်ရန် တောင်းဆိုပြီး သင့်အဖွဲ့၏ လုပ်ငန်းစဉ်ဖြင့် စစ်ဆေးပါ။" : "Request a free trial and evaluate it with your team’s workflow."}</p>
            </div>
            <ScrollToPricingLink slug={product.slug} label={mm ? "စမ်းသပ်ရန် အစီအစဉ် ကြည့်ပါ" : "View trial and plans"} className="industry-primary" />
          </div>
        </section>
      </>}
    </main>
  );
}

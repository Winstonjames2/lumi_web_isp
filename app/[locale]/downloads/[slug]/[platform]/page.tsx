import {
  ArrowLeft,
  ArrowRight,
  Download,
  Home,
  MonitorDown,
  Smartphone,
  Database,
} from "lucide-react";
import { Link } from "@/i18n/routing";
import { getERPProducts } from "@/lib/api";
import { localizeERPProducts } from "@/lib/content";

type PageProps = {
  params: Promise<{ locale: string; slug: string; platform: string }>;
};

const platformMeta = {
  desktop: {
    label: "Desktop app",
    icon: MonitorDown,
    body: "Download a sample access guide for your assigned Lumi service.",
  },
  mobile: {
    label: "Mobile app",
    icon: Smartphone,
    body: "Download a sample access guide for your assigned Lumi service.",
  },
  web: {
    label: "ERP service details",
    icon: Database,
    body: "View your assigned ERP instance, plan, and service dates in the Lumi customer portal.",
  },
} as const;

export default async function DownloadPage({ params }: PageProps) {
  const { locale, slug, platform } = await params;
  const products = localizeERPProducts(
    await getERPProducts(locale as any),
    locale as any,
  );
  const product = products.find((item) => item.slug === slug);
  const meta =
    platformMeta[platform as keyof typeof platformMeta] ?? platformMeta.web;
  const Icon = meta.icon;
  const productName = product?.name ?? "Lumi ERP";

  return (
    <main className="min-h-[calc(100vh-14rem)] bg-[#f3f6fa]">
      <section className="section-shell py-12">
        <div className="flex flex-wrap items-center gap-4 text-sm font-semibold">
          <Link
            href="/portal/instances"
            className="inline-flex items-center gap-1.5 text-lumi-red hover:text-lumi-blue"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to my ERP services
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-ink/70 hover:text-lumi-red"
          >
            <Home className="h-4 w-4" />
            Back to website
          </Link>
        </div>
        <div className="mt-6 rounded-2xl border border-black/8 bg-white p-8 shadow-soft">
          <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
            <div className="max-w-2xl">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-lumi-red/10 text-lumi-red">
                <Icon className="h-6 w-6" />
              </div>
              <p className="mt-5 text-sm font-semibold uppercase text-lumi-red">
                {productName}
              </p>
              <h1 className="mt-2 text-3xl font-semibold text-ink">
                {meta.label}
              </h1>
              <p className="mt-4 text-sm leading-7 text-ink/65">{meta.body}</p>
            </div>
            <a
              href={`/api/customer/downloads/${slug}/${platform}/`}
              className="btn-glow inline-flex items-center justify-center gap-2 rounded-xl bg-lumi-red px-5 py-3 text-sm font-semibold text-white shadow-glow hover:bg-lumi-blue"
            >
              <Download className="h-4 w-4" />
              Download sample access bundle
            </a>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {[
              ["Version", "2026.05"],
              ["Access", "Requires active customer subscription"],
              ["Support", "Use portal support tickets for setup help"],
            ].map(([label, value]) => (
              <div
                key={label}
                className="rounded-xl border border-black/8 bg-[#f7f9fb] p-4"
              >
                <p className="text-xs font-semibold uppercase text-ink/45">
                  {label}
                </p>
                <p className="mt-2 text-sm font-semibold text-ink">{value}</p>
              </div>
            ))}
          </div>

          {platform === "web" ? (
            <div className="mt-6 rounded-xl border border-black/8 p-4">
              <p className="font-semibold text-ink">Service assignment</p>
              <p className="mt-2 text-sm leading-6 text-ink/60">
                To get help accessing your ERP, contact Lumi support from the portal.
              </p>
              <Link
                href="/portal/instances"
                className="mt-4 inline-flex items-center gap-2 rounded-xl border border-black/10 px-4 py-2 text-sm font-semibold text-ink/80 hover:border-lumi-red hover:text-lumi-red"
              >
                View assigned services
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : null}
        </div>
      </section>
    </main>
  );
}

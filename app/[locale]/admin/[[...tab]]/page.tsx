import { AcademicWorkspace } from "@/components/academic-workspace";
import { notFound, redirect } from "next/navigation";
import "../../../academic-workspace.css";

export const metadata = { robots: { index: false, follow: false } };

export default async function AdminPage({ params }: {
  params: Promise<{ locale: "en" | "mm"; tab?: string[] }>;
}) {
  const { locale, tab } = await params;
  const [section, product, action, ...extra] = tab ?? [];
  if (section === "modules" || section === "plans") redirect(`/${locale}/admin/products`);
  if (section === "articles" || section === "content") redirect(`/${locale}/admin/insights`);
  if (section === "products" && product) {
    if (product === "new" && !action)
      return <AcademicWorkspace locale={locale} area="admin" tab="products" productEditor="new" />;
    if (action === "edit" && !extra.length && /^[1-9]\d{0,9}$/.test(product) && Number(product) <= 2147483647)
      return <AcademicWorkspace locale={locale} area="admin" tab="products" productEditor={Number(product)} />;
    notFound();
  }
  return <AcademicWorkspace locale={locale} area="admin" tab={tab?.[0] ?? "dashboard"} />;
}

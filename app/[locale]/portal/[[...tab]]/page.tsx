import { AcademicWorkspace } from "@/components/academic-workspace";
import { notFound, redirect } from "next/navigation";
import type { InstanceSection } from "@/components/instance-workspace";
import "../../../academic-workspace.css";

export const metadata = { robots: { index: false, follow: false } };

export default async function PortalPage({ params, searchParams }: {
  params: Promise<{ locale: "en" | "mm"; tab?: string[] }>;
  searchParams: Promise<{ tab?: string }>;
}) {
  const { locale, tab } = await params;
  const { tab: legacyTab } = await searchParams;
  if (!tab && legacyTab === "instances") redirect("/" + locale + "/portal/instances");
  if (tab?.[0] === "browse" || (!tab && legacyTab === "browse")) redirect("/" + locale + "/features");
  if (tab?.[0] === "accounts") redirect(`/${locale}/portal/instances`);
  const instanceId = tab?.[0] === "instances" && tab[1] ? Number(tab[1]) : undefined;
  const section = tab?.[2] ?? "overview";
  if (instanceId !== undefined && (!Number.isSafeInteger(instanceId) || instanceId < 1 || !["overview", "settings", "subscription"].includes(section) || (tab?.length ?? 0) > 3)) notFound();
  return <AcademicWorkspace locale={locale} area="customer" tab={tab?.[0] ?? "overview"} instanceId={instanceId} instanceSection={section as InstanceSection} />;
}

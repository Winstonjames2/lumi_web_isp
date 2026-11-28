"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  Activity,
  ArrowUpRight,
  BookOpen,
  BookText,
  Building2,
  ClipboardList,
  CreditCard,
  Headphones,
  LayoutDashboard,
  LogOut,
  Mail,
  Package,
  Server,
  Users,
  type LucideIcon,
} from "lucide-react";
import {
  api,
  send,
  type Locale,
  type User,
} from "@/lib/academic-api";
import { translate, type Label } from "@/lib/academic-i18n";
import { LUMI_AUTH_CHANGED_EVENT } from "@/lib/customer-session";
import { CustomerWorkspace } from "./customer-workspace";
import { AdminWorkspace } from "./admin-workspace";
import { AdminSupport } from "./admin-support";
import { AdminProductEditor } from "./admin-product-editor";
import { LumiLogo } from "./lumi-logo";
import { WorkspaceSkeleton } from "./workspace-skeleton";
import { useToast } from "./toast-provider";
import type { InstanceSection } from "./instance-workspace";

const workspaceTabs = {
  customer: {
    overview: "overview",
    instances: "services",
    billing: "billing",
    requests: "requests",
    support: "support",
    activity: "activity",
    account: "profile",
  },
  admin: {
    dashboard: "dashboard",
    products: "products",
    insights: "insights",
    manuals: "manuals",
    users: "customers",
    "subscription-requests": "requests",
    "support-tickets": "tickets",
    "erp-instances": "instances",
    subscriptions: "subscriptions",
    inquiries: "inquiries",
  },
} satisfies Record<string, Record<string, Label>>;

const navigationIcons: Partial<Record<Label, LucideIcon>> = {
  overview: LayoutDashboard,
  dashboard: LayoutDashboard,
  services: Server,
  billing: CreditCard,
  requests: ClipboardList,
  support: Headphones,
  activity: Activity,
  profile: Building2,
  products: Package,
  insights: BookText,
  manuals: BookOpen,
  customers: Users,
  tickets: Headphones,
  instances: Server,
  subscriptions: ClipboardList,
  inquiries: Mail,
};

type Context = {
  locale: Locale;
  user: User | null;
  busy: boolean;
  t: (key: Label) => string;
  href: (path: string) => string;
  setUser: (user: User | null) => void;
  logout: () => Promise<void>;
  refresh: () => void;
  run: (task: () => Promise<void>, message?: string) => Promise<boolean>;
};
const LumiContext = createContext<Context | null>(null);
export function useLumi() {
  const ctx = useContext(LumiContext);
  if (!ctx) throw new Error("Lumi workspace context is unavailable.");
  return ctx;
}
export function Empty({ children }: { children?: ReactNode }) {
  const { t } = useLumi();
  return <div className="empty-state">{children || t("empty")}</div>;
}
export function PageTitle({
  title,
  children,
}: {
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="page-heading">
      <h1>{title}</h1>
      {children && <p>{children}</p>}
    </div>
  );
}
export function Field({
  label,
  name,
  type = "text",
  value,
  onChange,
  required = true,
}: {
  label: string;
  name: string;
  type?: string;
  value?: string;
  onChange?: (value: string) => void;
  required?: boolean;
}) {
  return (
    <label className="field">
      <span>{label}</span>
      <input
        name={name}
        type={type}
        value={value}
        onChange={
          onChange ? (event) => onChange(event.target.value) : undefined
        }
        required={required}
        maxLength={type === "password" ? 128 : 180}
        autoComplete={
          type === "password"
            ? "current-password"
            : type === "email"
              ? "email"
              : undefined
        }
      />
    </label>
  );
}

export function AcademicWorkspace({
  locale,
  area,
  tab,
  instanceId,
  instanceSection,
  productEditor,
}: {
  locale: Locale;
  area: "customer" | "admin";
  tab: string;
  instanceId?: number;
  instanceSection?: InstanceSection;
  productEditor?: "new" | number;
}) {
  const router = useRouter();
  const showToast = useToast();
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const t = (key: Label) => translate(locale, key);
  const href = (target: string) => "/" + locale + (target ? "/" + target : "");
  const tabs: Record<string, Label> = workspaceTabs[area];
  const activeTab = (Object.hasOwn(tabs, tab) ? tabs[tab] : Object.values(tabs).find(label => label === tab))
    ?? (area === "customer" ? "overview" : "dashboard");
  const refresh = useCallback(() => router.refresh(), [router]);

  useEffect(() => {
    let active = true;
    api<User>("auth/me").catch(() => null).then(account => {
      if (!active) return;
      setUser(account);
      setReady(true);
    });
    return () => {
      active = false;
    };
  }, []);

  async function run(
    task: () => Promise<void>,
    message = locale === "mm" ? "သိမ်းဆည်းပြီးပါပြီ။" : "Changes saved.",
  ) {
    setBusy(true);
    try {
      await task();
      if (message) showToast(message);
      return true;
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Request failed.", "error");
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    await run(async () => {
      await send("auth/logout", {});
      setUser(null);
      window.dispatchEvent(new Event(LUMI_AUTH_CHANGED_EVENT));
      router.push(href("login"));
    }, "");
  }

  return (
    <LumiContext.Provider
      value={{
        locale,
        user,
        busy,
        t,
        href,
        setUser,
        refresh,
        run,
        logout,
      }}
    >
      <main className="academic-workspace">
        {ready && user?.role !== area ? (
          <section className="container section narrow">
            <PageTitle title={t(area === "customer" ? "portal" : "admin")} />
            <p>{area === "customer"
              ? locale === "mm" ? "ဖောက်သည်အကောင့်ဖြင့် ဝင်ရောက်ပါ။" : "Sign in with a customer account to view your services."
              : locale === "mm" ? "စီမံခန့်ခွဲသူအကောင့် လိုအပ်ပါသည်။" : "An administrator account is required."}</p>
            <Link className="button" href={href(!user ? "login" : user.role === "admin" ? "admin" : "portal")}>
              {t(!user ? "login" : user.role === "admin" ? "admin" : "portal")}
            </Link>
          </section>
        ) : (
          <WorkspaceFrame area={area} activeTab={activeTab} tabs={tabs} initializing={!ready}>
            {!ready || !user ? (
              <>
                <div className="workspace-heading-row"><PageTitle title={t(productEditor === "new" ? "createProduct" : productEditor ? "editProduct" : activeTab === "billing" ? "subscriptions" : activeTab)} /></div>
                <WorkspaceSkeleton area={area} tab={activeTab} label={t("loading")} />
              </>
            ) : area === "customer" ? (
              <CustomerWorkspace key={user.id} tab={activeTab} user={user} instanceId={instanceId} instanceSection={instanceSection} />
            ) : productEditor ? (
              <AdminProductEditor key={productEditor} product={productEditor} />
            ) : activeTab === "tickets" ? (
              <AdminSupport />
            ) : (
              <AdminWorkspace key={activeTab} tab={activeTab} />
            )}
          </WorkspaceFrame>
        )}
      </main>
    </LumiContext.Provider>
  );
}

export function WorkspaceFrame({
  area,
  activeTab,
  tabs,
  initializing,
  children,
}: {
  area: "customer" | "admin";
  activeTab: Label;
  tabs: Record<string, Label>;
  initializing: boolean;
  children: ReactNode;
}) {
  const { locale, href, t, logout, user, busy } = useLumi();
  const pathname = usePathname().replace(/^\/(en|mm)(?=\/|$)/, "");
  const customer = area === "customer";
  const profileName = user?.name.trim();
  const adminName = profileName && !/^\S+@\S+$/.test(profileName) ? profileName : t("administrator");
  const accountLabel = customer ? user?.name : adminName;
  const portal = customer ? "portal" : "admin";
  const navigation = useRef<HTMLElement>(null);

  useEffect(() => {
    const nav = navigation.current;
    const active = nav?.querySelector('[aria-current="page"]');
    if (!nav || !active || nav.scrollWidth <= nav.clientWidth) return;
    const windowBounds = nav.getBoundingClientRect();
    const tabBounds = active.getBoundingClientRect();
    if (tabBounds.left < windowBounds.left) nav.scrollLeft += tabBounds.left - windowBounds.left;
    if (tabBounds.right > windowBounds.right) nav.scrollLeft += tabBounds.right - windowBounds.right;
  }, [activeTab]);

  return (
    <>
      <header className="workspace-header">
        <div className="workspace-header-inner">
          <Link href={href("")} className="workspace-brand" aria-label={`Lumi Compass · ${t("home")}`}>
            <LumiLogo className="h-10 w-32" />
          </Link>
          <div className="workspace-header-actions">
            {initializing
              ? <span className="skeleton-block workspace-user-placeholder" aria-hidden="true" />
              : <span className="workspace-user" title={accountLabel}>{accountLabel}</span>}
            <Link className="workspace-header-link" href={"/" + (locale === "mm" ? "en" : "mm") + pathname}>
              {locale === "mm" ? "English" : "မြန်မာ"}
            </Link>
            {initializing ? <span className="skeleton-block workspace-signout-placeholder" aria-hidden="true" /> : (
              <button type="button" className="workspace-header-link" onClick={logout} disabled={busy} aria-label={t("logout")}>
                <LogOut size={16} aria-hidden="true" />
                <span>{t("logout")}</span>
              </button>
            )}
          </div>
        </div>
      </header>
      <div className="workspace-shell">
        <aside className="workspace-sidebar">
          <div className="workspace-identity">
            <span>{t(portal)}</span>
            {customer && user?.company_name && <strong>{user.company_name}</strong>}
            {customer && initializing && <span className="skeleton-block workspace-company-placeholder" aria-hidden="true" />}
          </div>
          <nav ref={navigation} aria-label={customer ? "Customer navigation" : "Administrator navigation"}>
            {Object.entries(tabs).map(([path, key]) => {
              const Icon = navigationIcons[key];
              return (
                <Link key={path} href={href(portal + "/" + path)} aria-current={activeTab === key ? "page" : undefined}>
                  {Icon && <Icon size={17} strokeWidth={1.8} aria-hidden="true" />}
                  {t(key)}
                </Link>
              );
            })}
          </nav>
          {customer && (
            <Link className="sidebar-help" href={href("manual")}>
              {t("manuals")}<ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          )}
        </aside>
        <section className="workspace-content">{children}</section>
      </div>
    </>
  );
}

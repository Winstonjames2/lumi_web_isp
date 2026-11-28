import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Suspense } from "react";
import "../globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { LanguageSuggestion } from "@/components/language-suggestion";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { ContentStoreProvider } from "@/lib/content-store";
import { SessionProvider } from "@/lib/session-provider";
import { ToastProvider } from "@/components/toast-provider";
import { DEFAULT_SEO, SITE_URL, SITE_NAME } from "@/lib/seo";
import { Analytics } from "@vercel/analytics/next";

export const dynamic = "force-dynamic";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: DEFAULT_SEO.title,
  description: DEFAULT_SEO.description,
  keywords: DEFAULT_SEO.keywords,
  openGraph: DEFAULT_SEO.openGraph,
  twitter: DEFAULT_SEO.twitter,
  alternates: DEFAULT_SEO.alternates,
  robots: DEFAULT_SEO.robots,
  icons: {
    icon: {
      url: "/favicon.png",
      type: "image/png",
      sizes: "248x248",
    },
    shortcut: "/favicon.ico",
    apple: {
      url: "/favicon.png",
      sizes: "248x248",
    },
  },
  applicationName: SITE_NAME,
  authors: [{ name: "Twin Brothers Management System" }],
  creator: "Twin Brothers Management System",
  publisher: SITE_NAME,
  category: "Technology",
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function RootLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;
  if (!routing.locales.includes(locale as any)) {
    notFound();
  }
  setRequestLocale(locale);
  const messages = await getMessages();

  return (
    <html lang={locale === "mm" ? "my" : "en"}>
      <body className={`${inter.className} relative`}>
        <NextIntlClientProvider messages={messages}>
          <ContentStoreProvider locale={locale}>
            <SessionProvider>
              <ToastProvider>
                <Suspense fallback={null}>
                  <SiteHeader />
                </Suspense>
                {children}
                <LanguageSuggestion />
                <Suspense fallback={null}>
                  <SiteFooter />
                </Suspense>
                <Analytics />
              </ToastProvider>
            </SessionProvider>
          </ContentStoreProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}

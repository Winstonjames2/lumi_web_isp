import type { Metadata } from "next";

/** Central SEO constants and metadata builders for the public website. */
export const SITE_URL = "https://lumicompass.com";
export const SITE_NAME = "Lumi Compass";
export const DEFAULT_OG_IMAGE = `${SITE_URL}/Lumi%20Poster.png`;

type SiteLocale = "en" | "mm";

function normalisePath(path = "") {
  if (!path || path === "/") return "";
  return path.startsWith("/") ? path : `/${path}`;
}

export function getLanguageTag(locale: string) {
  return locale === "mm" ? "my" : "en";
}

export function getLocalizedUrl(locale: SiteLocale, path = "") {
  return `${SITE_URL}/${locale}${normalisePath(path)}`;
}

export function toAbsoluteUrl(pathOrUrl: string) {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  return new URL(pathOrUrl, `${SITE_URL}/`).toString();
}

export function getLocalizedAlternates(path = "") {
  const normalisedPath = normalisePath(path);

  return {
    en: getLocalizedUrl("en", normalisedPath),
    my: getLocalizedUrl("mm", normalisedPath),
    "x-default": getLocalizedUrl("en", normalisedPath),
  };
}

export function buildPageMetadata({
  locale,
  title,
  description,
  path = "",
  image = DEFAULT_OG_IMAGE,
}: {
  locale: SiteLocale;
  title: string;
  description: string;
  path?: string;
  image?: string;
}): Metadata {
  const url = getLocalizedUrl(locale, path);
  const imageUrl = toAbsoluteUrl(image);

  return {
    title,
    description,
    alternates: {
      canonical: url,
      languages: getLocalizedAlternates(path),
    },
    openGraph: {
      title,
      description,
      url,
      type: "website",
      siteName: SITE_NAME,
      locale: getLanguageTag(locale),
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: `${SITE_NAME} — ERP and logistics software for Myanmar businesses`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imageUrl],
    },
  };
}

export const NO_INDEX_METADATA: Metadata = {
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
    },
  },
};

/** Prevent user-supplied CMS content from terminating a JSON-LD script tag. */
export function serializeJsonLd(value: unknown) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

export const DEFAULT_SEO = {
  title: {
    template: "%s | Lumi Compass",
    default: "Lumi Compass - Myanmar ERP & Logistics Software for SME Businesses",
  },
  description:
    "Lumi Compass provides ERP software for Myanmar SMEs to manage logistics, warehouse, inventory, fleet, dispatch, and daily business operations.",
  keywords: [
    "Lumi",
    "Lumi Compass",
    "ERP software Myanmar",
    "Myanmar logistics software",
    "ERP for Myanmar SME",
    "warehouse management Myanmar",
    "fleet tracking Myanmar",
    "inventory management software",
    "logistics ERP platform",
    "Myanmar business software",
  ],
  openGraph: {
    type: "website" as const,
    siteName: SITE_NAME,
    locale: "en",
    url: SITE_URL,
    images: [
      {
        url: DEFAULT_OG_IMAGE,
        width: 1200,
        height: 630,
        alt: "Lumi Compass — Myanmar ERP and logistics platform",
      },
    ],
  },
  twitter: {
    card: "summary_large_image" as const,
    title: "Lumi Compass - Myanmar ERP & Logistics Software for SME Businesses",
    description: "ERP software for logistics, warehouse, inventory, fleet, and dispatch operations in Myanmar.",
    images: [DEFAULT_OG_IMAGE],
  },
  alternates: {
    canonical: SITE_URL,
    languages: getLocalizedAlternates(),
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large" as const,
      "max-snippet": -1,
    },
  },
};

export type Language = "en" | "mm";

type EditorialColumns = {
  id: number;
  slug: string;
  is_published: boolean;
  published_at: string | null;
  author_name: string;
};

export type ProductRow = {
  id: number;
  name: string;
  slug: string;
  category: string;
  is_active: boolean;
};

export type ProductTranslation = {
  id: number;
  product: number;
  language: Language;
  tagline: string;
  summary: string;
  description: string;
};

export type Manual = EditorialColumns & { product: number };
export type Insight = EditorialColumns & { image_url: string | null };

export type ContentTranslation = {
  id: number;
  language: Language;
  title: string;
  excerpt: string;
  body: string;
} & (
  | { manual: number; insight: null }
  | { manual: null; insight: number }
);

import type { ToolSlug } from '../../config/site';

export interface GuideSection {
  id: string;
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  tip?: string;
}

export interface GuideFaq {
  q: string;
  a: string;
}

export interface GuideArticle {
  topicId: string;
  slug: string;
  toolId: ToolSlug;
  relatedTools: ToolSlug[];
  relatedTopics: string[];
  publishedAt: string;
  updatedAt: string;
  readingTimeMinutes: number;
  title: string;
  seoTitle: string;
  seoDescription: string;
  summary: string;
  keyTakeaways: string[];
  sections: GuideSection[];
  faqs?: GuideFaq[];
}

export interface GuideManifestEntry {
  topicId: string;
  toolId: ToolSlug;
  lastmod: string;
  slugsByLang: Partial<Record<'ar' | 'en' | 'fr' | 'es' | 'tr' | 'id', string>>;
}

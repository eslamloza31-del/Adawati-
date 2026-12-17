import type { SupportedLang } from '../../config/site';
import type { GuideManifestEntry } from './types';

/**
 * Central registry mapping canonical educational topics to their localized
 * published slugs. Adding or removing a language entry here automatically
 * updates reciprocal hreflang links, sitemaps, and server-side SEO tags
 * without generating duplicate or thin placeholder URLs.
 */
export const GUIDE_MANIFEST: GuideManifestEntry[] = [
  {
    topicId: 'disposable-email-privacy',
    toolId: 'temp-mail',
    lastmod: '2026-12-11',
    slugsByLang: {
      ar: 'disposable-email-privacy',
      en: 'disposable-email-privacy',
      fr: 'disposable-email-privacy',
      es: 'disposable-email-privacy',
      tr: 'disposable-email-privacy',
      id: 'disposable-email-privacy',
    },
  },
  {
    topicId: 'qr-code-design-printing',
    toolId: 'qr-generator',
    lastmod: '2026-12-11',
    slugsByLang: {
      ar: 'qr-code-design-printing',
      en: 'qr-code-design-printing',
      fr: 'qr-code-design-printing',
      es: 'qr-code-design-printing',
      tr: 'qr-code-design-printing',
      id: 'qr-code-design-printing',
    },
  },
  {
    topicId: 'browser-image-compression',
    toolId: 'image-compressor',
    lastmod: '2026-12-11',
    slugsByLang: {
      ar: 'browser-image-compression',
      en: 'browser-image-compression',
      fr: 'browser-image-compression',
      es: 'browser-image-compression',
      tr: 'browser-image-compression',
      id: 'browser-image-compression',
    },
  },
  {
    topicId: 'password-entropy-security',
    toolId: 'password-generator',
    lastmod: '2026-12-11',
    slugsByLang: {
      ar: 'password-entropy-security',
      en: 'password-entropy-security',
      fr: 'password-entropy-security',
      es: 'password-entropy-security',
      tr: 'password-entropy-security',
      id: 'password-entropy-security',
    },
  },
  {
    topicId: 'writing-readability-word-count',
    toolId: 'word-counter',
    lastmod: '2026-12-11',
    slugsByLang: {
      ar: 'writing-readability-word-count',
      en: 'writing-readability-word-count',
      fr: 'writing-readability-word-count',
      es: 'writing-readability-word-count',
      tr: 'writing-readability-word-count',
      id: 'writing-readability-word-count',
    },
  },
  {
    topicId: 'unit-conversion-precision',
    toolId: 'unit-converter',
    lastmod: '2026-12-11',
    slugsByLang: {
      ar: 'unit-conversion-precision',
      en: 'unit-conversion-precision',
      fr: 'unit-conversion-precision',
      es: 'unit-conversion-precision',
      tr: 'unit-conversion-precision',
      id: 'unit-conversion-precision',
    },
  },
];

export function getPublishedGuideAlternates(
  topicId: string
): Partial<Record<SupportedLang, string>> {
  const entry = GUIDE_MANIFEST.find((item) => item.topicId === topicId);
  if (!entry) return {};
  const result: Partial<Record<SupportedLang, string>> = {};
  for (const [lang, slug] of Object.entries(entry.slugsByLang) as [SupportedLang, string][]) {
    if (slug) {
      result[lang] = `guides/${slug}`;
    }
  }
  return result;
}

export function getPublishedSlugsForLang(lang: SupportedLang): GuideManifestEntry[] {
  return GUIDE_MANIFEST.filter((entry) => Boolean(entry.slugsByLang[lang]));
}

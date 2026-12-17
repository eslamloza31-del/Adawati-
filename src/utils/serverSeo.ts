import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE_CONFIG, type LegalSlug, type SupportedLang, type ToolSlug } from '../config/site.ts';
import { getPublishedGuideAlternates } from '../content/guides/manifest.ts';
import type { GuideArticle } from '../content/guides/types';
import type { LocaleDictionary } from '../i18n/types';
import { buildSeoGraph, type SeoPayload } from './seo.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const LOCALES_DIR = path.resolve(__dirname, '../i18n/locales');

const localeCache = new Map<SupportedLang, LocaleDictionary>();
const guideCache = new Map<SupportedLang, GuideArticle[]>();

function getLocaleSync(lang: SupportedLang): LocaleDictionary {
  const cached = localeCache.get(lang);
  if (cached) return cached;
  const raw = fs.readFileSync(path.join(LOCALES_DIR, `${lang}.json`), 'utf8');
  const parsed = JSON.parse(raw) as LocaleDictionary;
  localeCache.set(lang, parsed);
  return parsed;
}

async function getGuidesSync(lang: SupportedLang): Promise<GuideArticle[]> {
  const cached = guideCache.get(lang);
  if (cached) return cached;
  let mod: { guides: GuideArticle[] };
  switch (lang) {
    case 'ar':
      mod = await import('../content/guides/ar.ts');
      break;
    case 'fr':
      mod = await import('../content/guides/fr.ts');
      break;
    case 'es':
      mod = await import('../content/guides/es.ts');
      break;
    case 'tr':
      mod = await import('../content/guides/tr.ts');
      break;
    case 'id':
      mod = await import('../content/guides/id.ts');
      break;
    case 'en':
    default:
      mod = await import('../content/guides/en.ts');
      break;
  }
  guideCache.set(lang, mod.guides);
  return mod.guides;
}

function escapeAttr(val: string): string {
  return val
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeHtmlText(val: string): string {
  return val.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function escapeJsonLd(obj: unknown): string {
  return JSON.stringify(obj).replace(/</g, '\\u003c');
}

export interface ResolvedRouteSeo {
  statusCode: number;
  lang: SupportedLang;
  dir: 'rtl' | 'ltr';
  payload: SeoPayload;
}

export async function resolveRouteSeo(pathname: string): Promise<ResolvedRouteSeo | null> {
  const cleanPath = pathname.replace(/\/+$/, '') || '/';
  const segments = cleanPath.split('/').filter(Boolean);

  if (segments.length === 0) {
    // Root path redirects client-side to detected language
    const enLocale = getLocaleSync('en');
    return {
      statusCode: 200,
      lang: 'en',
      dir: 'ltr',
      payload: {
        lang: 'en',
        subPath: '',
        title: enLocale.meta.homeTitle,
        description: enLocale.meta.homeDescription,
        siteName: enLocale.meta.ogSiteName,
        schemaType: 'WebSite',
        faqs: enLocale.home.faqItems,
      },
    };
  }

  const first = segments[0] as SupportedLang;
  if (!SITE_CONFIG.i18n.supported.includes(first)) {
    const enLocale = getLocaleSync('en');
    const isValidLegacyTool =
      segments.length === 2 &&
      segments[0] === 'tools' &&
      SITE_CONFIG.tools.some((item) => item.slug === segments[1]);
    const isValidLegacyGuidesIndex = segments.length === 1 && segments[0] === 'guides';
    const enGuides =
      segments.length === 2 && segments[0] === 'guides' ? await getGuidesSync('en') : [];
    const matchedLegacyGuide = enGuides.find((g) => g.slug === segments[1]);
    const isValidLegacyLegal =
      segments.length === 1 && SITE_CONFIG.legalPages.includes(segments[0] as LegalSlug);

    if (
      isValidLegacyTool ||
      isValidLegacyGuidesIndex ||
      matchedLegacyGuide ||
      isValidLegacyLegal
    ) {
      return resolveRouteSeo(`/${SITE_CONFIG.i18n.defaultLang}/${segments.join('/')}`);
    }

    return {
      statusCode: 404,
      lang: 'en',
      dir: 'ltr',
      payload: {
        lang: 'en',
        subPath: '',
        title: `${enLocale.meta.notFoundTitle} | ${enLocale.meta.brandName}`,
        description: enLocale.meta.notFoundDesc,
        siteName: enLocale.meta.ogSiteName,
        schemaType: 'WebPage',
        noIndex: true,
      },
    };
  }

  const lang = first;
  const langMeta = SITE_CONFIG.i18n.languages[lang];
  const t = getLocaleSync(lang);
  const subSegments = segments.slice(1);

  // /:lang/
  if (subSegments.length === 0) {
    return {
      statusCode: 200,
      lang,
      dir: langMeta.dir,
      payload: {
        lang,
        subPath: '',
        title: t.meta.homeTitle,
        description: t.meta.homeDescription,
        siteName: t.meta.ogSiteName,
        schemaType: 'WebSite',
        faqs: t.home.faqItems,
      },
    };
  }

  // /:lang/guides
  if (subSegments.length === 1 && subSegments[0] === 'guides') {
    return {
      statusCode: 200,
      lang,
      dir: langMeta.dir,
      payload: {
        lang,
        subPath: 'guides',
        title: t.guidesPage.seoTitle,
        description: t.guidesPage.seoDescription,
        siteName: t.meta.ogSiteName,
        schemaType: 'CollectionPage',
        breadcrumbs: [
          { name: t.toolCommon.breadcrumbHome, urlPath: `/${lang}/` },
          { name: t.nav.guides, urlPath: `/${lang}/guides` },
        ],
      },
    };
  }

  // /:lang/guides/:slug
  if (subSegments.length === 2 && subSegments[0] === 'guides') {
    const slug = subSegments[1];
    const guides = await getGuidesSync(lang);
    const article = guides.find((g) => g.slug === slug);
    if (!article) {
      return {
        statusCode: 404,
        lang,
        dir: langMeta.dir,
        payload: {
          lang,
          subPath: `guides/${slug}`,
          title: `${t.guidesPage.notFoundTitle} | ${t.meta.brandName}`,
          description: t.guidesPage.notFoundDesc,
          siteName: t.meta.ogSiteName,
          schemaType: 'WebPage',
          noIndex: true,
        },
      };
    }

    return {
      statusCode: 200,
      lang,
      dir: langMeta.dir,
      payload: {
        lang,
        subPath: `guides/${article.slug}`,
        title: article.seoTitle,
        description: article.seoDescription,
        siteName: t.meta.ogSiteName,
        schemaType: 'TechArticle',
        publishedTime: article.publishedAt,
        modifiedTime: article.updatedAt,
        customAlternates: getPublishedGuideAlternates(article.topicId),
        faqs: article.faqs,
        breadcrumbs: [
          { name: t.toolCommon.breadcrumbHome, urlPath: `/${lang}/` },
          { name: t.nav.guides, urlPath: `/${lang}/guides` },
          { name: article.title, urlPath: `/${lang}/guides/${article.slug}` },
        ],
      },
    };
  }

  // /:lang/tools/:slug
  if (subSegments.length === 2 && subSegments[0] === 'tools') {
    const slug = subSegments[1] as ToolSlug;
    const toolMeta = SITE_CONFIG.tools.find((item) => item.slug === slug);
    if (toolMeta) {
      const toolCopy = t.tools[toolMeta.id];
      return {
        statusCode: 200,
        lang,
        dir: langMeta.dir,
        payload: {
          lang,
          subPath: `tools/${toolMeta.slug}`,
          title: toolCopy.seoTitle,
          description: toolCopy.seoDescription,
          siteName: t.meta.ogSiteName,
          schemaType: 'WebApplication',
          toolName: toolCopy.name,
          faqs: toolCopy.faqs,
          breadcrumbs: [
            { name: t.toolCommon.breadcrumbHome, urlPath: `/${lang}/` },
            { name: toolCopy.name, urlPath: `/${lang}/tools/${toolMeta.slug}` },
          ],
        },
      };
    }
  }

  // /:lang/:legal
  if (subSegments.length === 1 && SITE_CONFIG.legalPages.includes(subSegments[0] as LegalSlug)) {
    const legalSlug = subSegments[0] as LegalSlug;
    const page = t.legal[legalSlug];
    return {
      statusCode: 200,
      lang,
      dir: langMeta.dir,
      payload: {
        lang,
        subPath: legalSlug,
        title: page.seoTitle,
        description: page.seoDescription,
        siteName: t.meta.ogSiteName,
        schemaType:
          legalSlug === 'about'
            ? 'AboutPage'
            : legalSlug === 'contact'
            ? 'ContactPage'
            : 'WebPage',
        breadcrumbs: [
          { name: t.toolCommon.breadcrumbHome, urlPath: `/${lang}/` },
          { name: page.title, urlPath: `/${lang}/${legalSlug}` },
        ],
      },
    };
  }

  // Unknown path inside supported language -> 404 + noindex
  return {
    statusCode: 404,
    lang,
    dir: langMeta.dir,
    payload: {
      lang,
      subPath: '',
      title: `${t.meta.notFoundTitle} | ${t.meta.brandName}`,
      description: t.meta.notFoundDesc,
      siteName: t.meta.ogSiteName,
      schemaType: 'WebPage',
      noIndex: true,
    },
  };
}

export function injectServerSeoHtml(
  htmlTemplate: string,
  resolved: ResolvedRouteSeo,
  origin: string
): string {
  const { lang, dir, payload } = resolved;
  const cleanSub = payload.subPath.replace(/^\/+/, '');
  const canonicalUrl = `${origin}/${lang}/${cleanSub}`;
  const ogImageUrl = `${origin}/og-image.png`;
  const langMeta = SITE_CONFIG.i18n.languages[lang];

  const tags: string[] = [];

  if (!payload.noIndex) {
    tags.push(`<link rel="canonical" href="${escapeAttr(canonicalUrl)}" />`);

    const alternatesMap: Partial<Record<SupportedLang, string>> =
      payload.customAlternates !== undefined && payload.customAlternates !== null
        ? payload.customAlternates
        : Object.fromEntries(SITE_CONFIG.i18n.supported.map((code) => [code, cleanSub]));

    for (const code of SITE_CONFIG.i18n.supported) {
      const targetSub = alternatesMap[code];
      if (targetSub === undefined) continue;
      const cleanTargetSub = targetSub.replace(/^\/+/, '');
      const altMeta = SITE_CONFIG.i18n.languages[code];
      tags.push(
        `<link rel="alternate" hreflang="${escapeAttr(altMeta.hreflang)}" href="${escapeAttr(
          `${origin}/${code}/${cleanTargetSub}`
        )}" />`
      );
      if (code !== lang) {
        tags.push(
          `<meta property="og:locale:alternate" content="${escapeAttr(altMeta.ogLocale)}" />`
        );
      }
    }

    const hasDefaultLangAlt = alternatesMap[SITE_CONFIG.i18n.defaultLang] !== undefined;
    const xDefaultSub =
      alternatesMap[SITE_CONFIG.i18n.defaultLang] ?? alternatesMap[lang] ?? cleanSub;
    const xDefaultLang = hasDefaultLangAlt ? SITE_CONFIG.i18n.defaultLang : lang;
    tags.push(
      `<link rel="alternate" hreflang="x-default" href="${escapeAttr(
        `${origin}/${xDefaultLang}/${xDefaultSub.replace(/^\/+/, '')}`
      )}" />`
    );
  }

  tags.push(`<meta property="og:locale" content="${escapeAttr(langMeta.ogLocale)}" />`);
  tags.push(`<meta property="og:url" content="${escapeAttr(canonicalUrl)}" />`);
  tags.push(`<meta property="og:image:alt" content="${escapeAttr(payload.title)}" />`);
  tags.push(`<meta name="twitter:title" content="${escapeAttr(payload.title)}" />`);
  tags.push(`<meta name="twitter:description" content="${escapeAttr(payload.description)}" />`);

  if (payload.publishedTime) {
    tags.push(
      `<meta property="article:published_time" content="${escapeAttr(payload.publishedTime)}" />`
    );
  }
  if (payload.modifiedTime) {
    tags.push(
      `<meta property="article:modified_time" content="${escapeAttr(payload.modifiedTime)}" />`
    );
  }

  const ldJson = buildSeoGraph(payload, origin, canonicalUrl);
  tags.push(
    `<script type="application/ld+json" data-adawati-schema="true">${escapeJsonLd(ldJson)}</script>`
  );

  let html = htmlTemplate;
  html = html.replace(/<html\s+lang="[^"]*"\s+dir="[^"]*"/, `<html lang="${lang}" dir="${dir}"`);
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtmlText(payload.title)}</title>`);
  html = html.replace(
    /<meta\s+name="description"[\s\S]*?\/>/,
    `<meta name="description" content="${escapeAttr(payload.description)}" />`
  );
  html = html.replace(
    /<meta\s+name="robots"[\s\S]*?\/>/,
    `<meta name="robots" content="${payload.noIndex ? 'noindex, follow' : 'index, follow'}" />`
  );
  html = html.replace(
    /<meta\s+property="og:title"[\s\S]*?\/>/,
    `<meta property="og:title" content="${escapeAttr(payload.title)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:description"[\s\S]*?\/>/,
    `<meta property="og:description" content="${escapeAttr(payload.description)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:type"[\s\S]*?\/>/,
    `<meta property="og:type" content="${payload.schemaType === 'TechArticle' ? 'article' : 'website'}" />`
  );
  html = html.replace(
    /<meta\s+property="og:site_name"[\s\S]*?\/>/,
    `<meta property="og:site_name" content="${escapeAttr(payload.siteName)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:image"[\s\S]*?\/>/,
    `<meta property="og:image" content="${escapeAttr(ogImageUrl)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:image"[\s\S]*?\/>/,
    `<meta name="twitter:image" content="${escapeAttr(ogImageUrl)}" />`
  );
  html = html.replace('<!--ADA_SEO_HEAD-->', tags.join('\n    '));

  return html;
}

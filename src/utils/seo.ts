import { SITE_CONFIG, type SupportedLang } from '../config/site.ts';

export interface BreadcrumbItem {
  name: string;
  urlPath: string;
}

export interface SeoPayload {
  lang: SupportedLang;
  subPath: string;
  title: string;
  description: string;
  siteName: string;
  schemaType?:
    | 'WebSite'
    | 'WebApplication'
    | 'AboutPage'
    | 'ContactPage'
    | 'WebPage'
    | 'CollectionPage'
    | 'TechArticle';
  faqs?: { q: string; a: string }[];
  toolName?: string;
  breadcrumbs?: BreadcrumbItem[];
  customAlternates?: Partial<Record<SupportedLang, string>> | null;
  noIndex?: boolean;
  publishedTime?: string;
  modifiedTime?: string;
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function removeMeta(attr: 'name' | 'property', key: string) {
  document.head.querySelectorAll(`meta[${attr}="${key}"]`).forEach((el) => el.remove());
}

function upsertLink(rel: string, href: string, hreflang?: string) {
  const selector = hreflang
    ? `link[rel="${rel}"][hreflang="${hreflang}"]`
    : `link[rel="${rel}"]:not([hreflang])`;
  let el = document.head.querySelector(selector) as HTMLLinkElement | null;
  if (!el) {
    el = document.createElement('link');
    el.rel = rel;
    if (hreflang) el.hreflang = hreflang;
    document.head.appendChild(el);
  }
  el.href = href;
}

function clearAlternateLinks() {
  document.head
    .querySelectorAll('link[rel="alternate"][hreflang]')
    .forEach((el) => el.remove());
  document.head
    .querySelectorAll('meta[property="og:locale:alternate"]')
    .forEach((el) => el.remove());
}

export function buildSeoGraph(payload: SeoPayload, origin: string, canonicalUrl: string) {
  const graph: Record<string, unknown>[] = [];

  if (payload.schemaType === 'WebApplication') {
    graph.push({
      '@type': 'WebApplication',
      name: payload.toolName ?? payload.title,
      url: canonicalUrl,
      inLanguage: payload.lang,
      applicationCategory: 'UtilitiesApplication',
      operatingSystem: 'All',
      isAccessibleForFree: true,
      description: payload.description,
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
      },
      publisher: {
        '@type': 'Organization',
        name: payload.siteName,
        url: origin,
      },
    });
  } else if (payload.schemaType === 'TechArticle') {
    graph.push({
      '@type': 'TechArticle',
      headline: payload.title,
      description: payload.description,
      inLanguage: payload.lang,
      url: canonicalUrl,
      mainEntityOfPage: canonicalUrl,
      ...(payload.publishedTime ? { datePublished: payload.publishedTime } : {}),
      ...(payload.modifiedTime ? { dateModified: payload.modifiedTime } : {}),
      author: {
        '@type': 'Organization',
        name: payload.siteName,
        url: origin,
      },
      publisher: {
        '@type': 'Organization',
        name: payload.siteName,
        url: origin,
      },
    });
  } else if (payload.schemaType === 'WebSite') {
    graph.push({
      '@type': 'WebSite',
      name: payload.siteName,
      url: canonicalUrl,
      inLanguage: payload.lang,
      description: payload.description,
    });
    graph.push({
      '@type': 'Organization',
      name: payload.siteName,
      url: origin,
      email: SITE_CONFIG.brand.contactEmail,
    });
  } else {
    graph.push({
      '@type': payload.schemaType ?? 'WebPage',
      name: payload.title,
      url: canonicalUrl,
      inLanguage: payload.lang,
      description: payload.description,
    });
  }

  if (payload.breadcrumbs && payload.breadcrumbs.length > 0) {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: payload.breadcrumbs.map((crumb, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: crumb.name,
        item: crumb.urlPath.startsWith('http')
          ? crumb.urlPath
          : `${origin}${crumb.urlPath.startsWith('/') ? '' : '/'}${crumb.urlPath}`,
      })),
    });
  }

  if (payload.faqs && payload.faqs.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: payload.faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.q,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.a,
        },
      })),
    });
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}

export function applySeoMetadata(payload: SeoPayload) {
  const origin =
    typeof window !== 'undefined' && window.location.origin
      ? window.location.origin
      : SITE_CONFIG.brand.domain;

  const cleanSub = payload.subPath.replace(/^\/+/, '');
  const canonicalUrl = `${origin}/${payload.lang}/${cleanSub}`;
  const ogImageUrl = `${origin}/og-image.png`;
  const langMeta = SITE_CONFIG.i18n.languages[payload.lang];

  document.title = payload.title;
  upsertMeta('name', 'description', payload.description);
  upsertMeta('name', 'robots', payload.noIndex ? 'noindex, follow' : 'index, follow');

  upsertMeta('property', 'og:type', payload.schemaType === 'TechArticle' ? 'article' : 'website');
  upsertMeta('property', 'og:title', payload.title);
  upsertMeta('property', 'og:description', payload.description);
  upsertMeta('property', 'og:site_name', payload.siteName);
  upsertMeta('property', 'og:locale', langMeta.ogLocale);
  upsertMeta('property', 'og:url', canonicalUrl);
  upsertMeta('property', 'og:image', ogImageUrl);
  upsertMeta('property', 'og:image:width', '1200');
  upsertMeta('property', 'og:image:height', '630');
  upsertMeta('property', 'og:image:alt', payload.title);

  if (payload.publishedTime) {
    upsertMeta('property', 'article:published_time', payload.publishedTime);
  } else {
    removeMeta('property', 'article:published_time');
  }
  if (payload.modifiedTime) {
    upsertMeta('property', 'article:modified_time', payload.modifiedTime);
  } else {
    removeMeta('property', 'article:modified_time');
  }

  upsertMeta('name', 'twitter:card', 'summary_large_image');
  upsertMeta('name', 'twitter:title', payload.title);
  upsertMeta('name', 'twitter:description', payload.description);
  upsertMeta('name', 'twitter:image', ogImageUrl);

  clearAlternateLinks();

  if (payload.noIndex) {
    document.head.querySelectorAll('link[rel="canonical"]').forEach((el) => el.remove());
  } else {
    upsertLink('canonical', canonicalUrl);

    const alternatesMap: Partial<Record<SupportedLang, string>> =
      payload.customAlternates !== undefined && payload.customAlternates !== null
        ? payload.customAlternates
        : Object.fromEntries(SITE_CONFIG.i18n.supported.map((code) => [code, cleanSub]));

    for (const code of SITE_CONFIG.i18n.supported) {
      const targetSub = alternatesMap[code];
      if (targetSub === undefined) continue;
      const cleanTargetSub = targetSub.replace(/^\/+/, '');
      const altMeta = SITE_CONFIG.i18n.languages[code];
      upsertLink('alternate', `${origin}/${code}/${cleanTargetSub}`, altMeta.hreflang);

      if (code !== payload.lang) {
        const altLocaleMeta = document.createElement('meta');
        altLocaleMeta.setAttribute('property', 'og:locale:alternate');
        altLocaleMeta.setAttribute('content', altMeta.ogLocale);
        document.head.appendChild(altLocaleMeta);
      }
    }

    const hasDefaultLangAlt = alternatesMap[SITE_CONFIG.i18n.defaultLang] !== undefined;
    const xDefaultSub =
      alternatesMap[SITE_CONFIG.i18n.defaultLang] ?? alternatesMap[payload.lang] ?? cleanSub;
    const xDefaultLang = hasDefaultLangAlt ? SITE_CONFIG.i18n.defaultLang : payload.lang;
    upsertLink(
      'alternate',
      `${origin}/${xDefaultLang}/${xDefaultSub.replace(/^\/+/, '')}`,
      'x-default'
    );
  }

  const ldJson = buildSeoGraph(payload, origin, canonicalUrl);

  let scriptEl = document.head.querySelector(
    'script[data-adawati-schema="true"]'
  ) as HTMLScriptElement | null;
  if (!scriptEl) {
    scriptEl = document.createElement('script');
    scriptEl.type = 'application/ld+json';
    scriptEl.setAttribute('data-adawati-schema', 'true');
    document.head.appendChild(scriptEl);
  }
  scriptEl.textContent = JSON.stringify(ldJson);
}

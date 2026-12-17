import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE_CONFIG, type SupportedLang } from '../src/config/site.ts';
import { GUIDE_MANIFEST, getPublishedGuideAlternates } from '../src/content/guides/manifest.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PUBLIC_DIR = path.resolve(__dirname, '../public');
const TODAY = '2026-12-11';

interface UrlEntry {
  loc: string;
  lastmod: string;
  priority: string;
  alternates: { hreflang: string; href: string }[];
}

function buildStandardAlternates(origin: string, subPath: string): { hreflang: string; href: string }[] {
  const cleanSub = subPath.replace(/^\/+/, '');
  const list = SITE_CONFIG.i18n.supported.map((code) => ({
    hreflang: SITE_CONFIG.i18n.languages[code].hreflang,
    href: `${origin}/${code}/${cleanSub}`,
  }));
  list.push({
    hreflang: 'x-default',
    href: `${origin}/${SITE_CONFIG.i18n.defaultLang}/${cleanSub}`,
  });
  return list;
}

function buildGuideAlternates(origin: string, topicId: string, currentLang: SupportedLang): { hreflang: string; href: string }[] {
  const altMap = getPublishedGuideAlternates(topicId);
  const list: { hreflang: string; href: string }[] = [];
  for (const code of SITE_CONFIG.i18n.supported) {
    const sub = altMap[code];
    if (!sub) continue;
    list.push({
      hreflang: SITE_CONFIG.i18n.languages[code].hreflang,
      href: `${origin}/${code}/${sub}`,
    });
  }
  const defaultSub = altMap[SITE_CONFIG.i18n.defaultLang] ?? altMap[currentLang];
  const defaultCode = altMap[SITE_CONFIG.i18n.defaultLang]
    ? SITE_CONFIG.i18n.defaultLang
    : currentLang;
  if (defaultSub) {
    list.push({
      hreflang: 'x-default',
      href: `${origin}/${defaultCode}/${defaultSub}`,
    });
  }
  return list;
}

function renderUrlSetXml(entries: UrlEntry[]): string {
  const lines: string[] = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
  ];
  for (const entry of entries) {
    lines.push('  <url>');
    lines.push(`    <loc>${entry.loc}</loc>`);
    lines.push(`    <lastmod>${entry.lastmod}</lastmod>`);
    lines.push(`    <priority>${entry.priority}</priority>`);
    for (const alt of entry.alternates) {
      lines.push(`    <xhtml:link rel="alternate" hreflang="${alt.hreflang}" href="${alt.href}" />`);
    }
    lines.push('  </url>');
  }
  lines.push('</urlset>');
  return lines.join('\n') + '\n';
}

function renderSitemapIndexXml(origin: string): string {
  const lines: string[] = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ];
  for (const lang of SITE_CONFIG.i18n.supported) {
    lines.push('  <sitemap>');
    lines.push(`    <loc>${origin}/sitemap-${lang}.xml</loc>`);
    lines.push(`    <lastmod>${TODAY}</lastmod>`);
    lines.push('  </sitemap>');
  }
  lines.push('</sitemapindex>');
  return lines.join('\n') + '\n';
}

function generate() {
  const origin = SITE_CONFIG.brand.domain.replace(/\/+$/, '');
  fs.writeFileSync(path.join(PUBLIC_DIR, 'sitemap.xml'), renderSitemapIndexXml(origin), 'utf8');

  for (const lang of SITE_CONFIG.i18n.supported) {
    const entries: UrlEntry[] = [];

    // 1. Language Home
    entries.push({
      loc: `${origin}/${lang}/`,
      lastmod: TODAY,
      priority: '1.0',
      alternates: buildStandardAlternates(origin, ''),
    });

    // 2. All Tools
    for (const tool of SITE_CONFIG.tools) {
      entries.push({
        loc: `${origin}/${lang}/tools/${tool.slug}`,
        lastmod: TODAY,
        priority: '0.9',
        alternates: buildStandardAlternates(origin, `tools/${tool.slug}`),
      });
    }

    // 3. Learning Center Index
    entries.push({
      loc: `${origin}/${lang}/guides`,
      lastmod: TODAY,
      priority: '0.8',
      alternates: buildStandardAlternates(origin, 'guides'),
    });

    // 4. Published Educational Articles for this Language
    for (const guideEntry of GUIDE_MANIFEST) {
      const slug = guideEntry.slugsByLang[lang];
      if (!slug) continue;
      entries.push({
        loc: `${origin}/${lang}/guides/${slug}`,
        lastmod: guideEntry.lastmod,
        priority: '0.8',
        alternates: buildGuideAlternates(origin, guideEntry.topicId, lang),
      });
    }

    // 5. Legal Pages
    for (const legalSlug of SITE_CONFIG.legalPages) {
      entries.push({
        loc: `${origin}/${lang}/${legalSlug}`,
        lastmod: TODAY,
        priority: '0.5',
        alternates: buildStandardAlternates(origin, legalSlug),
      });
    }

    const outPath = path.join(PUBLIC_DIR, `sitemap-${lang}.xml`);
    fs.writeFileSync(outPath, renderUrlSetXml(entries), 'utf8');
    console.log(`Generated sitemap-${lang}.xml (${entries.length} URLs)`);
  }
}

generate();

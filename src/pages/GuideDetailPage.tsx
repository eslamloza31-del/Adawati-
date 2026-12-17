import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Clock,
  Lightbulb,
} from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { SITE_CONFIG } from '../config/site';
import { getGuideBySlug, loadGuidesForLang } from '../content/guides';
import { getPublishedGuideAlternates } from '../content/guides/manifest';
import type { GuideArticle } from '../content/guides/types';
import { buildLocalizedPath } from '../i18n/detect';
import { useI18n } from '../i18n/I18nContext';
import { applySeoMetadata } from '../utils/seo';
import { ToolIcon } from '../components/ToolIcon';
import { AdSlot } from '../components/AdSlot';

export default function GuideDetailPage() {
  const { slug = '' } = useParams<{ slug: string }>();
  const { lang, dir, t } = useI18n();
  const [article, setArticle] = useState<GuideArticle | null>(null);
  const [allGuides, setAllGuides] = useState<GuideArticle[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    let active = true;
    setLoaded(false);
    Promise.all([getGuideBySlug(lang, slug), loadGuidesForLang(lang)]).then(
      ([found, list]) => {
        if (!active) return;
        setArticle(found ?? null);
        setAllGuides(list);
        setLoaded(true);
      }
    );
    return () => {
      active = false;
    };
  }, [lang, slug]);

  useEffect(() => {
    if (!t || !loaded) return;

    if (!article) {
      applySeoMetadata({
        lang,
        subPath: `guides/${slug}`,
        title: `${t.guidesPage.notFoundTitle} | ${t.meta.brandName}`,
        description: t.guidesPage.notFoundDesc,
        siteName: t.meta.ogSiteName,
        schemaType: 'WebPage',
        noIndex: true,
      });
      return;
    }

    applySeoMetadata({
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
        { name: t.toolCommon.breadcrumbHome, urlPath: buildLocalizedPath(lang, '') },
        { name: t.nav.guides, urlPath: buildLocalizedPath(lang, 'guides') },
        { name: article.title, urlPath: buildLocalizedPath(lang, `guides/${article.slug}`) },
      ],
    });
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [lang, t, loaded, article, slug]);

  if (!t || !loaded) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-6 animate-pulse">
        <div className="h-5 w-48 rounded bg-slate-200 dark:bg-slate-800" />
        <div className="h-10 w-3/4 rounded bg-slate-200 dark:bg-slate-800" />
        <div className="h-64 rounded-2xl bg-slate-200 dark:bg-slate-800" />
      </div>
    );
  }

  const BackArrow = dir === 'rtl' ? ArrowRight : ArrowLeft;
  const ForwardArrow = dir === 'rtl' ? ArrowLeft : ArrowRight;

  if (!article) {
    return (
      <div className="max-w-xl mx-auto px-4 sm:px-6 py-20 text-center space-y-5">
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
          {t.guidesPage.notFoundTitle}
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
          {t.guidesPage.notFoundDesc}
        </p>
        <Link
          to={buildLocalizedPath(lang, 'guides')}
          className="inline-flex items-center justify-center min-h-[44px] px-6 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors"
        >
          {t.guidesPage.backToGuides}
        </Link>
      </div>
    );
  }

  const primaryTool = SITE_CONFIG.tools.find((item) => item.id === article.toolId)!;
  const primaryToolCopy = t.tools[primaryTool.id];

  const relatedGuidesList = article.relatedTopics
    .map((topicId) => allGuides.find((item) => item.topicId === topicId))
    .filter((item): item is GuideArticle => Boolean(item));

  const relatedToolsList = [primaryTool, ...article.relatedTools
    .map((id) => SITE_CONFIG.tools.find((item) => item.id === id))
    .filter((item): item is NonNullable<typeof item> => Boolean(item))];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-10">
      {/* Breadcrumb */}
      <nav aria-label={t.toolCommon.breadcrumbLabel} className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link
              to={buildLocalizedPath(lang, '')}
              className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
            >
              {t.toolCommon.breadcrumbHome}
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link
              to={buildLocalizedPath(lang, 'guides')}
              className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
            >
              {t.nav.guides}
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="font-semibold text-slate-900 dark:text-white truncate max-w-[220px] sm:max-w-md">
            {article.title}
          </li>
        </ol>
      </nav>

      <article className="space-y-8">
        <header className="space-y-4">
          <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            <Link
              to={buildLocalizedPath(lang, `tools/${primaryTool.slug}`)}
              className="inline-flex items-center gap-2 font-semibold text-blue-600 dark:text-blue-400 hover:underline"
            >
              <ToolIcon name={primaryTool.iconName} className="w-4 h-4" />
              <span>{primaryToolCopy.name}</span>
            </Link>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 tabular-nums">
              <Clock className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                {article.readingTimeMinutes} {t.guidesPage.minutesRead}
              </span>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {t.guidesPage.updatedLabel}:{' '}
              <time dateTime={article.updatedAt}>{article.updatedAt}</time>
            </span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-950 dark:text-white leading-tight text-balance">
            {article.title}
          </h1>

          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
            {article.summary}
          </p>
        </header>

        {/* Key Takeaways */}
        <section
          aria-labelledby="guide-takeaways-heading"
          className="rounded-2xl border border-blue-200 dark:border-blue-900/70 bg-blue-50/70 dark:bg-blue-950/30 p-5 sm:p-6 space-y-3"
        >
          <h2
            id="guide-takeaways-heading"
            className="text-base font-bold text-slate-950 dark:text-white flex items-center gap-2"
          >
            <BookOpen className="w-4 h-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
            <span>{t.guidesPage.keyTakeawaysTitle}</span>
          </h2>
          <ul className="space-y-2">
            {article.keyTakeaways.map((point, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2.5 text-sm sm:text-base text-slate-700 dark:text-slate-200 leading-relaxed"
              >
                <CheckCircle2
                  className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-1"
                  aria-hidden="true"
                />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Table of Contents */}
        <nav
          aria-labelledby="guide-toc-heading"
          className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-2.5"
        >
          <h2
            id="guide-toc-heading"
            className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wide"
          >
            {t.guidesPage.tocTitle}
          </h2>
          <ol className="space-y-1.5 list-decimal list-inside text-sm text-blue-600 dark:text-blue-400">
            {article.sections.map((section) => (
              <li key={section.id}>
                <a href={`#${section.id}`} className="hover:underline">
                  {section.heading}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        {/* Article Sections */}
        <div className="space-y-8">
          {article.sections.map((section) => (
            <section key={section.id} id={section.id} className="space-y-3 scroll-mt-24">
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-950 dark:text-white">
                {section.heading}
              </h2>
              {section.paragraphs.map((paragraph, pIdx) => (
                <p
                  key={pIdx}
                  className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed"
                >
                  {paragraph}
                </p>
              ))}
              {section.bullets && section.bullets.length > 0 && (
                <ul className="list-disc list-inside space-y-1.5 text-sm sm:text-base text-slate-700 dark:text-slate-300 pt-1">
                  {section.bullets.map((bullet, bIdx) => (
                    <li key={bIdx} className="leading-relaxed">
                      {bullet}
                    </li>
                  ))}
                </ul>
              )}
              {section.tip && (
                <aside className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 p-4 flex items-start gap-3">
                  <Lightbulb
                    className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {section.tip}
                  </p>
                </aside>
              )}
            </section>
          ))}
        </div>
      </article>

      {/* Direct Tool CTA Banner */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5 shadow-xs">
        <div className="flex items-start gap-4">
          <div
            className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${primaryTool.accentClass}`}
          >
            <ToolIcon name={primaryTool.iconName} className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
              {t.guidesPage.tryToolTitle}
            </p>
            <h2 className="text-lg font-bold text-slate-950 dark:text-white">
              {primaryToolCopy.name}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-xl">
              {primaryToolCopy.shortDesc}
            </p>
          </div>
        </div>
        <Link
          to={buildLocalizedPath(lang, `tools/${primaryTool.slug}`)}
          className="min-h-[48px] px-5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0"
        >
          <span>{t.guidesPage.tryToolButton}</span>
          <ForwardArrow className="w-4 h-4" aria-hidden="true" />
        </Link>
      </section>

      <AdSlot placement="toolBottom" />

      {/* Article FAQs */}
      {article.faqs && article.faqs.length > 0 && (
        <section className="pt-6 border-t border-slate-200 dark:border-slate-800 space-y-4">
          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-950 dark:text-white">
            {t.guidesPage.faqTitle}
          </h2>
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {article.faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={idx} className="py-2">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full min-h-[48px] py-2 flex items-center justify-between gap-4 text-start text-sm sm:text-base font-semibold text-slate-950 dark:text-slate-100 hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      className={`w-5 h-5 shrink-0 text-slate-400 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-blue-600 dark:text-blue-400' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <p className="pb-3 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                      {faq.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Related Guides */}
      {relatedGuidesList.length > 0 && (
        <section className="pt-6 border-t border-slate-200 dark:border-slate-800 space-y-4">
          <h2 className="text-xl font-extrabold tracking-tight text-slate-950 dark:text-white">
            {t.guidesPage.relatedGuidesTitle}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {relatedGuidesList.map((rel) => (
              <Link
                key={rel.slug}
                to={buildLocalizedPath(lang, `guides/${rel.slug}`)}
                className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 hover:border-blue-600 dark:hover:border-blue-500 transition-colors space-y-2"
              >
                <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                  {t.tools[rel.toolId].name}
                </p>
                <h3 className="text-base font-bold text-slate-950 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                  {rel.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 line-clamp-2">
                  {rel.summary}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Related Tools */}
      <section className="pt-6 border-t border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-xl font-extrabold tracking-tight text-slate-950 dark:text-white">
            {t.guidesPage.relatedToolsTitle}
          </h2>
          <Link
            to={buildLocalizedPath(lang, 'guides')}
            className="min-h-[44px] inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline"
          >
            <BackArrow className="w-4 h-4" aria-hidden="true" />
            <span>{t.guidesPage.backToGuides}</span>
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {relatedToolsList.map((tool) => {
            const copy = t.tools[tool.id];
            return (
              <Link
                key={tool.id}
                to={buildLocalizedPath(lang, `tools/${tool.slug}`)}
                className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 hover:border-blue-600 dark:hover:border-blue-500 transition-colors space-y-2"
              >
                <div
                  className={`w-9 h-9 rounded-lg flex items-center justify-center ${tool.accentClass}`}
                >
                  <ToolIcon name={tool.iconName} className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-bold text-slate-950 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400">
                  {copy.name}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                  {copy.shortDesc}
                </p>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}

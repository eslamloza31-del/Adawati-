import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, ChevronDown, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SITE_CONFIG, type ToolSlug } from '../config/site';
import { getGuidesForTool } from '../content/guides';
import type { GuideArticle } from '../content/guides/types';
import { buildLocalizedPath } from '../i18n/detect';
import { useI18n } from '../i18n/I18nContext';
import { applySeoMetadata } from '../utils/seo';
import { AdSlot } from './AdSlot';
import { ToolIcon } from './ToolIcon';

export function ToolLayout({
  toolId,
  children,
}: {
  toolId: ToolSlug;
  children: React.ReactNode;
}) {
  const { lang, dir, t } = useI18n();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [toolGuides, setToolGuides] = useState<GuideArticle[]>([]);

  const toolMeta = SITE_CONFIG.tools.find((item) => item.id === toolId)!;
  const toolContent = t ? t.tools[toolId] : null;

  useEffect(() => {
    let active = true;
    getGuidesForTool(lang, toolId).then((list) => {
      if (active) setToolGuides(list);
    });
    return () => {
      active = false;
    };
  }, [lang, toolId]);

  useEffect(() => {
    if (!t || !toolContent) return;
    applySeoMetadata({
      lang,
      subPath: `tools/${toolMeta.slug}`,
      title: toolContent.seoTitle,
      description: toolContent.seoDescription,
      siteName: t.meta.ogSiteName,
      schemaType: 'WebApplication',
      toolName: toolContent.name,
      faqs: toolContent.faqs,
      breadcrumbs: [
        { name: t.toolCommon.breadcrumbHome, urlPath: buildLocalizedPath(lang, '') },
        { name: toolContent.name, urlPath: buildLocalizedPath(lang, `tools/${toolMeta.slug}`) },
      ],
    });
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [lang, t, toolContent, toolMeta.slug]);

  if (!t || !toolContent) return null;

  const relatedTools = toolMeta.related
    .map((slug) => SITE_CONFIG.tools.find((item) => item.id === slug))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  const BackArrow = dir === 'rtl' ? ArrowRight : ArrowLeft;
  const ForwardArrow = dir === 'rtl' ? ArrowLeft : ArrowRight;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-10">
      {/* Breadcrumb + Back Link */}
      <header className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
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
              <li aria-current="page" className="font-semibold text-slate-900 dark:text-white">
                {toolContent.name}
              </li>
            </ol>
          </nav>

          <Link
            to={buildLocalizedPath(lang, '')}
            className="inline-flex items-center gap-2 min-h-[44px] text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
          >
            <BackArrow className="w-4 h-4" aria-hidden="true" />
            <span>{t.toolCommon.backToTools}</span>
          </Link>
        </div>

        <div className="flex items-start gap-4">
          <div
            className={`w-12 h-12 rounded-xl border border-slate-200/80 dark:border-slate-800 flex items-center justify-center shrink-0 ${toolMeta.accentClass}`}
          >
            <ToolIcon name={toolMeta.iconName} className="w-6 h-6" />
          </div>
          <div className="space-y-1.5">
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-950 dark:text-white text-balance">
              {toolContent.name}
            </h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
              {toolContent.shortDesc}
            </p>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 pt-0.5">
              {t.categories[toolMeta.category]} · {t.toolCommon.privacyNote}
            </p>
          </div>
        </div>
      </header>

      {/* Primary Interactive Workspace Panel */}
      <section
        aria-label={toolContent.name}
        className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs p-5 sm:p-7 lg:p-9"
      >
        {children}
      </section>

      <AdSlot placement="toolBottom" />

      {/* Technical Guide */}
      <article className="pt-8 border-t border-slate-200 dark:border-slate-800 space-y-6">
        <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-950 dark:text-white">
          {t.toolCommon.guideTitle}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-7">
          {toolContent.guide.map((section, idx) => (
            <section key={idx} className="space-y-2">
              <h3 className="text-base sm:text-lg font-bold text-slate-950 dark:text-slate-100">
                {section.heading}
              </h3>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                {section.body}
              </p>
            </section>
          ))}
        </div>
      </article>

      {/* 4 FAQs */}
      <section className="pt-8 border-t border-slate-200 dark:border-slate-800 space-y-4">
        <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-950 dark:text-white">
          {t.toolCommon.faqTitle}
        </h2>
        <div className="divide-y divide-slate-200 dark:divide-slate-800">
          {toolContent.faqs.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={idx} className="py-2.5">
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
                  <p className="pb-3 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
                    {faq.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <AdSlot placement="inFeed" />

      {/* Educational Guides for this Tool */}
      {toolGuides.length > 0 && (
        <section className="pt-8 border-t border-slate-200 dark:border-slate-800 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-xl font-extrabold tracking-tight text-slate-950 dark:text-white">
              {t.toolCommon.educationalGuidesTitle}
            </h2>
            <Link
              to={buildLocalizedPath(lang, 'guides')}
              className="min-h-[44px] inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
            >
              <span>{t.guidesPage.backToGuides}</span>
              <ForwardArrow className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-4">
            {toolGuides.map((guide) => (
              <Link
                key={guide.slug}
                to={buildLocalizedPath(lang, `guides/${guide.slug}`)}
                className="group rounded-2xl border border-blue-200/80 dark:border-blue-900/60 bg-blue-50/40 dark:bg-blue-950/20 p-5 sm:p-6 hover:border-blue-600 dark:hover:border-blue-500 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-3 text-xs font-semibold text-blue-600 dark:text-blue-400">
                    <span className="inline-flex items-center gap-1.5">
                      <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{t.nav.guides}</span>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>
                        {guide.readingTimeMinutes} {t.toolCommon.minutesRead}
                      </span>
                    </span>
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-slate-950 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                    {guide.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-2xl">
                    {guide.summary}
                  </p>
                </div>
                <span className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 dark:text-blue-400 whitespace-nowrap shrink-0">
                  <span>{t.toolCommon.readGuide}</span>
                  <ForwardArrow className="w-4 h-4" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Suggested Related Tools */}
      <section className="pt-8 border-t border-slate-200 dark:border-slate-800 space-y-5">
        <h2 className="text-xl font-extrabold tracking-tight text-slate-950 dark:text-white">
          {t.toolCommon.relatedTitle}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {relatedTools.map((rel) => {
            const relCopy = t.tools[rel.id];
            return (
              <Link
                key={rel.id}
                to={buildLocalizedPath(lang, `tools/${rel.slug}`)}
                className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 hover:border-blue-600 dark:hover:border-blue-500 shadow-xs transition-colors flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center ${rel.accentClass}`}
                  >
                    <ToolIcon name={rel.iconName} className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-slate-950 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                    {relCopy.name}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 line-clamp-2">
                    {relCopy.shortDesc}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400">
                  <span>{t.home.openTool}</span>
                  <ForwardArrow className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}

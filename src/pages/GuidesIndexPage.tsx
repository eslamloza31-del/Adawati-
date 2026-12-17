import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SITE_CONFIG, type ToolSlug } from '../config/site';
import { loadGuidesForLang } from '../content/guides';
import type { GuideArticle } from '../content/guides/types';
import { buildLocalizedPath } from '../i18n/detect';
import { useI18n } from '../i18n/I18nContext';
import { applySeoMetadata } from '../utils/seo';
import { ToolIcon } from '../components/ToolIcon';
import { AdSlot } from '../components/AdSlot';

export default function GuidesIndexPage() {
  const { lang, dir, t } = useI18n();
  const [guides, setGuides] = useState<GuideArticle[]>([]);
  const [activeTool, setActiveTool] = useState<'all' | ToolSlug>('all');

  useEffect(() => {
    let active = true;
    loadGuidesForLang(lang).then((list) => {
      if (active) setGuides(list);
    });
    return () => {
      active = false;
    };
  }, [lang]);

  useEffect(() => {
    if (!t) return;
    applySeoMetadata({
      lang,
      subPath: 'guides',
      title: t.guidesPage.seoTitle,
      description: t.guidesPage.seoDescription,
      siteName: t.meta.ogSiteName,
      schemaType: 'CollectionPage',
      breadcrumbs: [
        { name: t.toolCommon.breadcrumbHome, urlPath: buildLocalizedPath(lang, '') },
        { name: t.nav.guides, urlPath: buildLocalizedPath(lang, 'guides') },
      ],
    });
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [lang, t]);

  const filteredGuides = useMemo(() => {
    if (activeTool === 'all') return guides;
    return guides.filter((g) => g.toolId === activeTool);
  }, [guides, activeTool]);

  if (!t) return null;

  const ForwardArrow = dir === 'rtl' ? ArrowLeft : ArrowRight;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-10">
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
          <li aria-current="page" className="font-semibold text-slate-900 dark:text-white">
            {t.nav.guides}
          </li>
        </ol>
      </nav>

      {/* Header */}
      <header className="space-y-3 max-w-3xl">
        <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-blue-600 dark:text-blue-400">
          <BookOpen className="w-4 h-4" aria-hidden="true" />
          <span>{t.nav.guides}</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-950 dark:text-white text-balance">
          {t.guidesPage.title}
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          {t.guidesPage.subtitle}
        </p>
      </header>

      {/* Tool Filter Tabs */}
      <div
        role="tablist"
        aria-label={t.guidesPage.title}
        className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-x-auto no-scrollbar max-w-full sm:inline-flex"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTool === 'all'}
          onClick={() => setActiveTool('all')}
          className={`min-h-[44px] px-3 sm:px-4 rounded-lg text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            activeTool === 'all'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white hover:bg-white/80 dark:hover:bg-slate-800/80'
          }`}
        >
          {t.guidesPage.filterAll}
        </button>
        {SITE_CONFIG.tools.map((tool) => {
          const active = activeTool === tool.id;
          return (
            <button
              key={tool.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTool(tool.id)}
              className={`min-h-[44px] px-3 sm:px-4 rounded-lg text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white hover:bg-white/80 dark:hover:bg-slate-800/80'
              }`}
            >
              {t.tools[tool.id].name}
            </button>
          );
        })}
      </div>

      {/* Articles Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredGuides.map((article) => {
          const toolMeta = SITE_CONFIG.tools.find((item) => item.id === article.toolId)!;
          const toolCopy = t.tools[article.toolId];
          return (
            <article
              key={article.slug}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between gap-5 shadow-xs hover:border-blue-600 dark:hover:border-blue-500 transition-colors"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <Link
                    to={buildLocalizedPath(lang, `tools/${toolMeta.slug}`)}
                    className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400"
                  >
                    <span
                      className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${toolMeta.accentClass}`}
                    >
                      <ToolIcon name={toolMeta.iconName} className="w-4 h-4" />
                    </span>
                    <span>{toolCopy.name}</span>
                  </Link>
                  <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>
                      {article.readingTimeMinutes} {t.guidesPage.minutesRead}
                    </span>
                  </span>
                </div>

                <div className="space-y-2">
                  <h2 className="text-lg font-bold text-slate-950 dark:text-white leading-snug">
                    <Link
                      to={buildLocalizedPath(lang, `guides/${article.slug}`)}
                      className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                    >
                      {article.title}
                    </Link>
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {article.summary}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
                <Link
                  to={buildLocalizedPath(lang, `guides/${article.slug}`)}
                  className="min-h-[44px] inline-flex items-center gap-2 text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                >
                  <span>{t.guidesPage.readArticle}</span>
                  <ForwardArrow className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            </article>
          );
        })}
      </div>

      <AdSlot placement="inFeed" />
    </div>
  );
}

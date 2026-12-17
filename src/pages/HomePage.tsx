import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  Lock,
  MailCheck,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { SITE_CONFIG, type ToolCategory } from '../config/site';
import { buildLocalizedPath } from '../i18n/detect';
import { useI18n } from '../i18n/I18nContext';
import { applySeoMetadata } from '../utils/seo';
import { AdSlot } from '../components/AdSlot';
import { ToolIcon } from '../components/ToolIcon';

const CATEGORIES: ('all' | ToolCategory)[] = ['all', 'privacy', 'media', 'text', 'utilities'];
const PRIVACY_ICONS = [ShieldCheck, Lock, MailCheck, SlidersHorizontal];

export default function HomePage() {
  const { lang, dir, t } = useI18n();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') ?? '';
  const [query, setQuery] = useState(initialQuery);
  const [activeCategory, setActiveCategory] = useState<'all' | ToolCategory>('all');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    setQuery(searchParams.get('q') ?? '');
  }, [searchParams]);

  useEffect(() => {
    if (!t) return;
    applySeoMetadata({
      lang,
      subPath: '',
      title: t.meta.homeTitle,
      description: t.meta.homeDescription,
      siteName: t.meta.ogSiteName,
      schemaType: 'WebSite',
      faqs: t.home.faqItems,
    });
  }, [lang, t]);

  const popularTools = useMemo(
    () => SITE_CONFIG.tools.filter((tool) => tool.popular),
    []
  );

  const filteredTools = useMemo(() => {
    if (!t) return [];
    const q = query.trim().toLowerCase();
    return SITE_CONFIG.tools.filter((tool) => {
      if (activeCategory !== 'all' && tool.category !== activeCategory) {
        return false;
      }
      if (!q) return true;
      const copy = t.tools[tool.id];
      const catLabel = t.categories[tool.category].toLowerCase();
      return (
        copy.name.toLowerCase().includes(q) ||
        copy.shortDesc.toLowerCase().includes(q) ||
        catLabel.includes(q) ||
        tool.slug.includes(q)
      );
    });
  }, [t, query, activeCategory]);

  if (!t) return null;

  const ForwardArrow = dir === 'rtl' ? ArrowLeft : ArrowRight;

  const handleQueryChange = (next: string) => {
    setQuery(next);
    if (next.trim()) {
      setSearchParams({ q: next }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const target = document.getElementById('tools-grid');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="space-y-12 sm:space-y-16">
      {/* 2. Hero Headline & Description + 3. Main Tool Search */}
      <section className="hero-atmosphere border-b border-slate-200 dark:border-slate-800/80 bg-white dark:bg-slate-950">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-10 pb-12 sm:pt-16 sm:pb-16 text-center space-y-6">
          <p className="text-xs sm:text-sm font-semibold text-blue-600 dark:text-blue-400">
            {t.meta.brandTagline}
          </p>

          <h1 className="text-[clamp(2rem,5vw,3.35rem)] font-extrabold tracking-tight text-slate-950 dark:text-white leading-[1.16] text-balance">
            {t.hero.title}
          </h1>

          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl mx-auto">
            {t.hero.subtitle}
          </p>

          {/* Main Tool Search */}
          <form onSubmit={handleSearchSubmit} className="relative max-w-2xl mx-auto pt-2">
            <label htmlFor="hero-search-input" className="sr-only">
              {t.hero.searchPlaceholder}
            </label>
            <Search
              className="w-5 h-5 text-slate-400 absolute start-4 top-1/2 -translate-y-1/2 mt-1 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="hero-search-input"
              type="search"
              value={query}
              onChange={(e) => handleQueryChange(e.target.value)}
              placeholder={t.hero.searchPlaceholder}
              className={`w-full min-h-[56px] ps-12 ${
                query ? 'pe-12' : 'pe-4'
              } rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 shadow-sm text-sm sm:text-base text-slate-950 dark:text-slate-100 placeholder:text-slate-400 focus:bg-white dark:focus:bg-slate-900 focus:border-blue-600 dark:focus:border-blue-500 transition-colors`}
            />
            {query && (
              <button
                type="button"
                onClick={() => handleQueryChange('')}
                aria-label={t.hero.clearSearch}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center absolute end-1.5 top-1/2 -translate-y-1/2 mt-1 rounded-xl text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </form>
        </div>
      </section>

      {/* Main Content Sections */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-12 sm:space-y-16">
        {/* 4. Popular Tools (Horizontal scrollable layout on mobile, 4-col grid on desktop) */}
        <section aria-labelledby="popular-tools-heading" className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h2
              id="popular-tools-heading"
              className="text-lg sm:text-xl font-bold tracking-tight text-slate-950 dark:text-white"
            >
              {t.hero.popularLabel}
            </h2>
            <a
              href="#tools-grid"
              className="min-h-[44px] inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
            >
              <span>{t.hero.browseAll}</span>
              <ForwardArrow className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>

          <div className="flex sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 overflow-x-auto no-scrollbar snap-x snap-mandatory -mx-4 px-4 sm:mx-0 sm:px-0 pb-1">
            {popularTools.map((tool) => {
              const copy = t.tools[tool.id];
              return (
                <Link
                  key={tool.id}
                  to={buildLocalizedPath(lang, `tools/${tool.slug}`)}
                  className="group shrink-0 w-[224px] sm:w-auto snap-start rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-xs hover:border-blue-600 dark:hover:border-blue-500 transition-colors flex items-center gap-3.5 min-h-[76px]"
                >
                  <span
                    className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${tool.accentClass}`}
                  >
                    <ToolIcon name={tool.iconName} className="w-5 h-5" />
                  </span>
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <h3 className="text-sm font-bold text-slate-950 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors truncate">
                      {copy.name}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {t.categories[tool.category]}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        <AdSlot placement="topBanner" />

        {/* 5. All Tools with Category Filters */}
        <section id="tools-grid" className="space-y-6 scroll-mt-24">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 sm:gap-4">
            <div className="space-y-1.5">
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950 dark:text-white">
                {t.home.toolsSectionTitle}
              </h2>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-2xl">
                {t.home.toolsSectionSubtitle}
              </p>
            </div>
            <div className="flex items-center gap-4 shrink-0">
              <p className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400">
                <span className="font-mono tabular-nums">{filteredTools.length}</span>{' '}
                {t.home.resultsCountLabel}
              </p>
              <Link
                to={buildLocalizedPath(lang, 'guides')}
                className="min-h-[44px] inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap"
              >
                <span>{t.nav.guides}</span>
                <ForwardArrow className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Segmented Category Filter Control */}
          <div
            role="tablist"
            aria-label={t.home.toolsSectionTitle}
            className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-x-auto no-scrollbar max-w-full sm:inline-flex"
          >
            {CATEGORIES.map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveCategory(cat)}
                  className={`min-h-[44px] px-3 sm:px-4 rounded-lg text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white hover:bg-white/80 dark:hover:bg-slate-800/80'
                  }`}
                >
                  {t.categories[cat]}
                </button>
              );
            })}
          </div>

          {filteredTools.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 sm:p-12 text-center space-y-4 shadow-xs">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                {t.hero.noResultsTitle}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
                {t.hero.noResultsDesc}
              </p>
              <button
                type="button"
                onClick={() => {
                  handleQueryChange('');
                  setActiveCategory('all');
                }}
                className="min-h-[44px] px-5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                {t.hero.browseAll}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {filteredTools.map((tool) => {
                const copy = t.tools[tool.id];
                return (
                  <Link
                    key={tool.id}
                    to={buildLocalizedPath(lang, `tools/${tool.slug}`)}
                    className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between gap-6 shadow-xs hover:shadow-sm hover:border-blue-600 dark:hover:border-blue-500 transition-all duration-150"
                  >
                    <div className="space-y-4">
                      <div className="flex items-center justify-between gap-3">
                        <span
                          className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${tool.accentClass}`}
                        >
                          <ToolIcon name={tool.iconName} className="w-5 h-5" />
                        </span>
                        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                          {t.categories[tool.category]}
                        </span>
                      </div>

                      <div className="space-y-2">
                        <h3 className="text-lg font-bold text-slate-950 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                          {copy.name}
                        </h3>
                        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                          {copy.shortDesc}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
                      <span className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 dark:text-blue-400">
                        <span>{t.home.openTool}</span>
                        <ForwardArrow
                          className="w-4 h-4 transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5"
                          aria-hidden="true"
                        />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        <AdSlot placement="inFeed" />

        {/* 6. Why Choose Adawati */}
        <section aria-labelledby="why-adawati-heading" className="space-y-8 pt-2">
          <div className="max-w-2xl space-y-2">
            <h2
              id="why-adawati-heading"
              className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950 dark:text-white text-balance"
            >
              {t.home.whyTitle}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
              {t.home.whySubtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {t.home.whyItems.map((item, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xs space-y-3"
              >
                <p className="text-base font-mono font-bold text-blue-600 dark:text-blue-400 tabular-nums">
                  0{idx + 1}
                </p>
                <h3 className="text-base sm:text-lg font-bold text-slate-950 dark:text-white">
                  {item.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* 7. Privacy and Security Benefits */}
      <section
        aria-labelledby="privacy-benefits-heading"
        className="border-y border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 py-12 sm:py-16"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="max-w-2xl space-y-2">
            <h2
              id="privacy-benefits-heading"
              className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950 dark:text-white text-balance"
            >
              {t.home.privacyTitle}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
              {t.home.privacySubtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
            {t.home.privacyItems.map((item, idx) => {
              const Icon = PRIVACY_ICONS[idx % PRIVACY_ICONS.length];
              return (
                <div
                  key={idx}
                  className="flex items-start gap-4 p-4 sm:p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60"
                >
                  <div className="w-11 h-11 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="text-base font-bold text-slate-950 dark:text-white">
                      {item.title}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8. FAQ */}
      <section aria-labelledby="home-faq-heading" className="max-w-4xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="space-y-2">
          <h2
            id="home-faq-heading"
            className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950 dark:text-white"
          >
            {t.home.faqTitle}
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
            {t.home.faqSubtitle}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs divide-y divide-slate-200 dark:divide-slate-800 px-4 sm:px-6">
          {t.home.faqItems.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={idx} className="py-2">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full min-h-[48px] py-2.5 flex items-center justify-between gap-4 text-start text-sm sm:text-base font-semibold text-slate-950 dark:text-slate-100 hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer"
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
                  <p className="pb-4 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                    {faq.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

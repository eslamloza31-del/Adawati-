import React, { useState } from 'react';
import { ChevronDown, Globe, Menu, Moon, Search, Sun, X } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { SITE_CONFIG, type SupportedLang } from '../config/site';
import { buildLocalizedPath, stripLanguagePrefix } from '../i18n/detect';
import { useI18n } from '../i18n/I18nContext';
import { useTheme } from '../context/ThemeContext';
import { BrandLogo } from './BrandLogo';

export function Header() {
  const { lang, t } = useI18n();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [headerQuery, setHeaderQuery] = useState('');

  if (!t) return null;

  const handleLanguageChange = (nextLang: SupportedLang) => {
    const { rest } = stripLanguagePrefix(location.pathname);
    const nextPath = buildLocalizedPath(nextLang, rest);
    navigate(`${nextPath}${location.search}`);
    setMobileMenuOpen(false);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = headerQuery.trim();
    const homePath = buildLocalizedPath(lang, '');
    navigate(trimmed ? `${homePath}?q=${encodeURIComponent(trimmed)}` : homePath);
    setMobileMenuOpen(false);
  };

  const homeUrl = buildLocalizedPath(lang, '');
  const guidesUrl = buildLocalizedPath(lang, 'guides');
  const aboutUrl = buildLocalizedPath(lang, 'about');
  const contactUrl = buildLocalizedPath(lang, 'contact');

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/90 dark:bg-slate-950/90 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-8">
        {/* Zone 1: Brand Wordmark */}
        <Link
          to={homeUrl}
          aria-label={t.meta.brandName}
          className="flex items-center shrink-0 min-h-[44px]"
        >
          <BrandLogo variant="header" />
        </Link>

        {/* Zone 2: Concise single-line navigation */}
        <nav
          aria-label={t.nav.mainNavLabel}
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300"
        >
          <Link
            to={homeUrl}
            className="hover:text-blue-600 dark:hover:text-blue-400 hover:underline underline-offset-8 decoration-blue-600 dark:decoration-blue-400 decoration-2 transition-colors whitespace-nowrap shrink-0 py-2"
          >
            {t.nav.home}
          </Link>
          <a
            href={`${homeUrl}#tools-grid`}
            onClick={(e) => {
              if (location.pathname !== homeUrl) {
                e.preventDefault();
                navigate(`${homeUrl}#tools-grid`);
              }
            }}
            className="hover:text-blue-600 dark:hover:text-blue-400 hover:underline underline-offset-8 decoration-blue-600 dark:decoration-blue-400 decoration-2 transition-colors whitespace-nowrap shrink-0 py-2"
          >
            {t.nav.tools}
          </a>
          <Link
            to={guidesUrl}
            className="hover:text-blue-600 dark:hover:text-blue-400 hover:underline underline-offset-8 decoration-blue-600 dark:decoration-blue-400 decoration-2 transition-colors whitespace-nowrap shrink-0 py-2"
          >
            {t.nav.guides}
          </Link>
          <Link
            to={aboutUrl}
            className="hover:text-blue-600 dark:hover:text-blue-400 hover:underline underline-offset-8 decoration-blue-600 dark:decoration-blue-400 decoration-2 transition-colors whitespace-nowrap shrink-0 py-2"
          >
            {t.nav.about}
          </Link>
          <Link
            to={contactUrl}
            className="hover:text-blue-600 dark:hover:text-blue-400 hover:underline underline-offset-8 decoration-blue-600 dark:decoration-blue-400 decoration-2 transition-colors whitespace-nowrap shrink-0 py-2"
          >
            {t.nav.contact}
          </Link>
        </nav>

        {/* Zone 3: Compact Search + Language + Theme controls */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <form onSubmit={handleSearchSubmit} className="hidden lg:flex items-center relative">
            <label htmlFor="header-tool-search" className="sr-only">
              {t.nav.searchPlaceholder}
            </label>
            <Search
              className="w-4 h-4 text-slate-400 absolute start-3 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="header-tool-search"
              type="search"
              value={headerQuery}
              onChange={(e) => setHeaderQuery(e.target.value)}
              placeholder={t.nav.searchPlaceholder}
              className="w-44 xl:w-52 min-h-[44px] ps-9 pe-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-blue-600 dark:focus:border-blue-500 transition-colors"
            />
          </form>

          <div className="relative flex items-center">
            <label htmlFor="header-lang-select" className="sr-only">
              {t.nav.languageLabel}
            </label>
            <Globe
              className="w-4 h-4 text-slate-500 dark:text-slate-400 absolute start-2.5 pointer-events-none"
              aria-hidden="true"
            />
            <select
              id="header-lang-select"
              aria-label={t.nav.languageLabel}
              value={lang}
              onChange={(e) => handleLanguageChange(e.target.value as SupportedLang)}
              className="w-[100px] sm:w-auto truncate min-h-[44px] ps-8 pe-6 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200 cursor-pointer hover:border-slate-300 dark:hover:border-slate-700 transition-colors appearance-none"
            >
              {SITE_CONFIG.i18n.supported.map((code) => (
                <option key={code} value={code}>
                  {SITE_CONFIG.i18n.languages[code].nativeName}
                </option>
              ))}
            </select>
            <ChevronDown
              className="w-3.5 h-3.5 text-slate-400 absolute end-2 pointer-events-none"
              aria-hidden="true"
            />
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? t.nav.themeLight : t.nav.themeDark}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Moon className="w-4 h-4" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? t.nav.closeMenu : t.nav.openMenu}
            className="md:hidden min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-4 py-4 space-y-3">
          <form onSubmit={handleSearchSubmit} className="relative flex items-center">
            <label htmlFor="mobile-tool-search" className="sr-only">
              {t.nav.searchPlaceholder}
            </label>
            <Search
              className="w-4 h-4 text-slate-400 absolute start-3.5 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="mobile-tool-search"
              type="search"
              value={headerQuery}
              onChange={(e) => setHeaderQuery(e.target.value)}
              placeholder={t.nav.searchPlaceholder}
              className="w-full min-h-[44px] ps-10 pe-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100"
            />
          </form>
          <nav aria-label={t.nav.mainNavLabel} className="flex flex-col gap-1">
            <Link
              to={homeUrl}
              onClick={() => setMobileMenuOpen(false)}
              className="min-h-[44px] px-3 rounded-xl flex items-center text-sm font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900"
            >
              {t.nav.home}
            </Link>
            <a
              href={`${homeUrl}#tools-grid`}
              onClick={(e) => {
                setMobileMenuOpen(false);
                if (location.pathname !== homeUrl) {
                  e.preventDefault();
                  navigate(`${homeUrl}#tools-grid`);
                }
              }}
              className="min-h-[44px] px-3 rounded-xl flex items-center text-sm font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900"
            >
              {t.nav.tools}
            </a>
            <Link
              to={guidesUrl}
              onClick={() => setMobileMenuOpen(false)}
              className="min-h-[44px] px-3 rounded-xl flex items-center text-sm font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900"
            >
              {t.nav.guides}
            </Link>
            <Link
              to={aboutUrl}
              onClick={() => setMobileMenuOpen(false)}
              className="min-h-[44px] px-3 rounded-xl flex items-center text-sm font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900"
            >
              {t.nav.about}
            </Link>
            <Link
              to={contactUrl}
              onClick={() => setMobileMenuOpen(false)}
              className="min-h-[44px] px-3 rounded-xl flex items-center text-sm font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900"
            >
              {t.nav.contact}
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}

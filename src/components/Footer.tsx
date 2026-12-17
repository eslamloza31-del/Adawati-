import { Link, useLocation } from 'react-router-dom';
import { SITE_CONFIG } from '../config/site';
import { buildLocalizedPath, stripLanguagePrefix } from '../i18n/detect';
import { useI18n } from '../i18n/I18nContext';
import { useConsent } from '../context/ConsentContext';
import { BrandLogo } from './BrandLogo';

export function Footer() {
  const { lang, t } = useI18n();
  const { openPreferences } = useConsent();
  const location = useLocation();

  if (!t) return null;

  const { rest } = stripLanguagePrefix(location.pathname);

  return (
    <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 mt-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-3">
            <Link
              to={buildLocalizedPath(lang, '')}
              aria-label={t.meta.brandName}
              className="inline-flex items-center min-h-[44px]"
            >
              <BrandLogo variant="footer" />
            </Link>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              {t.footer.description}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-500">
              {t.footer.privacySummary}
            </p>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">
              {t.footer.toolsHeading}
            </h2>
            <ul className="space-y-1">
              {SITE_CONFIG.tools.map((tool) => (
                <li key={tool.id}>
                  <Link
                    to={buildLocalizedPath(lang, `tools/${tool.slug}`)}
                    className="inline-flex items-center min-h-[44px] sm:min-h-[36px] text-sm text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                  >
                    {t.tools[tool.id].name}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  to={buildLocalizedPath(lang, 'guides')}
                  className="inline-flex items-center min-h-[44px] sm:min-h-[36px] text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline transition-colors"
                >
                  {t.nav.guides}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">
              {t.footer.legalHeading}
            </h2>
            <ul className="space-y-1">
              {SITE_CONFIG.legalPages.map((slug) => (
                <li key={slug}>
                  <Link
                    to={buildLocalizedPath(lang, slug)}
                    className="inline-flex items-center min-h-[44px] sm:min-h-[36px] text-sm text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                  >
                    {t.legal[slug].title}
                  </Link>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={openPreferences}
                  className="inline-flex items-center min-h-[44px] sm:min-h-[36px] text-sm text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer"
                >
                  {t.cookiesBanner.manageLink}
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">
              {t.footer.languagesHeading}
            </h2>
            <ul className="grid grid-cols-2 gap-1">
              {SITE_CONFIG.i18n.supported.map((code) => (
                <li key={code}>
                  <Link
                    to={buildLocalizedPath(code, rest)}
                    hrefLang={code}
                    className={`inline-flex items-center min-h-[44px] sm:min-h-[36px] text-sm transition-colors ${
                      code === lang
                        ? 'font-semibold text-blue-600 dark:text-blue-400'
                        : 'text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400'
                    }`}
                  >
                    {SITE_CONFIG.i18n.languages[code].nativeName}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <p>
            © {new Date().getFullYear()} {t.meta.brandName}. {t.footer.copyright}
          </p>
          <div className="flex items-center gap-4">
            <a href="/sitemap.xml" className="min-h-[44px] inline-flex items-center hover:text-slate-800 dark:hover:text-slate-200">
              {t.footer.sitemapLabel}
            </a>
            <span aria-hidden="true">·</span>
            <a href="/ads.txt" className="min-h-[44px] inline-flex items-center hover:text-slate-800 dark:hover:text-slate-200">
              {t.footer.adsTxtLabel}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

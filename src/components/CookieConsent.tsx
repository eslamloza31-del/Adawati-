import { useEffect, useState } from 'react';
import { ShieldCheck, X } from 'lucide-react';
import { useConsent } from '../context/ConsentContext';
import { useI18n } from '../i18n/I18nContext';

export function CookieConsent() {
  const { t } = useI18n();
  const {
    consent,
    isModalOpen,
    openPreferences,
    closePreferences,
    acceptAll,
    rejectOptional,
    savePreferences,
  } = useConsent();

  const [analytics, setAnalytics] = useState(consent.analytics);
  const [ads, setAds] = useState(consent.ads);

  useEffect(() => {
    setAnalytics(consent.analytics);
    setAds(consent.ads);
  }, [consent.analytics, consent.ads, isModalOpen]);

  if (!t) return null;

  return (
    <>
      {!consent.decided && !isModalOpen && (
        <div
          role="region"
          aria-label={t.cookiesBanner.title}
          className="fixed bottom-2.5 inset-x-2.5 sm:inset-x-auto sm:end-4 sm:bottom-4 sm:max-w-md z-50 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-lg p-3.5 sm:p-4"
        >
          <div className="flex items-start gap-2.5 sm:gap-3">
            <ShieldCheck
              className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div className="space-y-2.5 sm:space-y-3 flex-1">
              <div>
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                  {t.cookiesBanner.title}
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                  {t.cookiesBanner.message}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={acceptAll}
                  className="min-h-[44px] px-4 rounded-lg bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  {t.cookiesBanner.acceptAll}
                </button>
                <button
                  type="button"
                  onClick={rejectOptional}
                  className="min-h-[44px] px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
                >
                  {t.cookiesBanner.rejectOptional}
                </button>
                <button
                  type="button"
                  onClick={openPreferences}
                  className="min-h-[44px] px-3 rounded-lg text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline cursor-pointer whitespace-nowrap"
                >
                  {t.cookiesBanner.customize}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {isModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cookie-modal-title"
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div className="w-full sm:max-w-lg rounded-t-2xl sm:rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl p-6 space-y-5">
            <div className="flex items-center justify-between gap-4">
              <h2
                id="cookie-modal-title"
                className="text-lg font-bold text-slate-900 dark:text-white"
              >
                {t.cookiesBanner.modalTitle}
              </h2>
              <button
                type="button"
                onClick={closePreferences}
                aria-label={t.nav.closeMenu}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-3">
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                    {t.cookiesBanner.necessaryTitle}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                    {t.cookiesBanner.necessaryDesc}
                  </p>
                </div>
                <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 whitespace-nowrap shrink-0">
                  {t.cookiesBanner.alwaysActive}
                </span>
              </div>

              <label className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 flex items-start justify-between gap-4 cursor-pointer">
                <div>
                  <span className="block text-sm font-semibold text-slate-900 dark:text-white">
                    {t.cookiesBanner.analyticsTitle}
                  </span>
                  <span className="block text-xs text-slate-600 dark:text-slate-400 mt-1">
                    {t.cookiesBanner.analyticsDesc}
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={analytics}
                  onChange={(e) => setAnalytics(e.target.checked)}
                  className="mt-1 w-5 h-5 accent-blue-600 dark:accent-blue-500 cursor-pointer shrink-0"
                />
              </label>

              <label className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 flex items-start justify-between gap-4 cursor-pointer">
                <div>
                  <span className="block text-sm font-semibold text-slate-900 dark:text-white">
                    {t.cookiesBanner.adsTitle}
                  </span>
                  <span className="block text-xs text-slate-600 dark:text-slate-400 mt-1">
                    {t.cookiesBanner.adsDesc}
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={ads}
                  onChange={(e) => setAds(e.target.checked)}
                  className="mt-1 w-5 h-5 accent-blue-600 dark:accent-blue-500 cursor-pointer shrink-0"
                />
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={rejectOptional}
                className="min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                {t.cookiesBanner.rejectOptional}
              </button>
              <button
                type="button"
                onClick={() => savePreferences({ analytics, ads })}
                className="min-h-[44px] px-5 rounded-lg bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-sm font-semibold cursor-pointer"
              >
                {t.cookiesBanner.savePreferences}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

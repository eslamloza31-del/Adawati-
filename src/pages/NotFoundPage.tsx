import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { buildLocalizedPath } from '../i18n/detect';
import { useI18n } from '../i18n/I18nContext';
import { applySeoMetadata } from '../utils/seo';

export default function NotFoundPage() {
  const { lang, t } = useI18n();

  useEffect(() => {
    if (!t) return;
    applySeoMetadata({
      lang,
      subPath: '',
      title: `${t.meta.notFoundTitle} | ${t.meta.brandName}`,
      description: t.meta.notFoundDesc,
      siteName: t.meta.ogSiteName,
      schemaType: 'WebPage',
      noIndex: true,
    });
  }, [lang, t]);

  if (!t) return null;

  return (
    <div className="max-w-xl mx-auto px-4 sm:px-6 py-20 text-center space-y-5">
      <p className="text-4xl font-mono font-extrabold text-blue-600 dark:text-blue-400 tabular-nums">404</p>
      <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
        {t.meta.notFoundTitle}
      </h1>
      <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
        {t.meta.notFoundDesc}
      </p>
      <Link
        to={buildLocalizedPath(lang, '')}
        className="inline-flex items-center justify-center min-h-[44px] px-6 rounded-xl bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-sm font-semibold transition-colors"
      >
        {t.meta.notFoundBack}
      </Link>
    </div>
  );
}

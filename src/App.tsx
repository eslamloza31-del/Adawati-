import React, { Suspense, lazy } from 'react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom';
import { SITE_CONFIG, type SupportedLang } from './config/site';
import { detectBrowserLanguage } from './i18n/detect';
import { I18nProvider, useI18n } from './i18n/I18nContext';
import { ThemeProvider } from './context/ThemeContext';
import { ConsentProvider } from './context/ConsentContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { CookieConsent } from './components/CookieConsent';
import { PageSkeleton } from './components/PageSkeleton';

const HomePage = lazy(() => import('./pages/HomePage'));
const GuidesIndexPage = lazy(() => import('./pages/GuidesIndexPage'));
const GuideDetailPage = lazy(() => import('./pages/GuideDetailPage'));
const LegalPage = lazy(() => import('./pages/LegalPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));
const TempMailPage = lazy(() => import('./pages/tools/TempMailPage'));
const QrGeneratorPage = lazy(() => import('./pages/tools/QrGeneratorPage'));
const ImageCompressorPage = lazy(() => import('./pages/tools/ImageCompressorPage'));
const PasswordGeneratorPage = lazy(() => import('./pages/tools/PasswordGeneratorPage'));
const WordCounterPage = lazy(() => import('./pages/tools/WordCounterPage'));
const UnitConverterPage = lazy(() => import('./pages/tools/UnitConverterPage'));

function RootLanguageRedirect() {
  const location = useLocation();
  let stored: string | null = null;
  try {
    stored = localStorage.getItem(SITE_CONFIG.i18n.storageKey);
  } catch {
    stored = null;
  }
  const detected = detectBrowserLanguage(
    typeof navigator !== 'undefined' ? navigator.languages : undefined,
    typeof navigator !== 'undefined' ? navigator.language : undefined,
    stored
  );
  return <Navigate to={`/${detected}/${location.search}`} replace />;
}

function LegacyPathRedirect() {
  const location = useLocation();
  let stored: string | null = null;
  try {
    stored = localStorage.getItem(SITE_CONFIG.i18n.storageKey);
  } catch {
    stored = null;
  }
  const detected = detectBrowserLanguage(
    typeof navigator !== 'undefined' ? navigator.languages : undefined,
    typeof navigator !== 'undefined' ? navigator.language : undefined,
    stored
  );
  const clean = location.pathname.replace(/^\/+/, '');
  return <Navigate to={`/${detected}/${clean}${location.search}`} replace />;
}

function Shell({ children }: { children: React.ReactNode }) {
  const { isLoading, t } = useI18n();

  if (isLoading || !t) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950">
        <div className="h-16 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-950/95" />
        <main className="flex-1">
          <PageSkeleton />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 selection:bg-blue-600 selection:text-white">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:start-2 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-blue-600 focus:text-white focus:text-sm focus:font-semibold"
      >
        {t.meta.skipToContent}
      </a>
      <Header />
      <main id="main-content" className="flex-1">
        <Suspense fallback={<PageSkeleton />}>{children}</Suspense>
      </main>
      <Footer />
      <CookieConsent />
    </div>
  );
}

function LocalizedRouter({ lang }: { lang: SupportedLang }) {
  return (
    <I18nProvider lang={lang}>
      <Shell>
        <Routes>
          <Route index element={<HomePage />} />
          <Route path="guides" element={<GuidesIndexPage />} />
          <Route path="guides/:slug" element={<GuideDetailPage />} />
          <Route path="tools/temp-mail" element={<TempMailPage />} />
          <Route path="tools/qr-generator" element={<QrGeneratorPage />} />
          <Route path="tools/image-compressor" element={<ImageCompressorPage />} />
          <Route path="tools/password-generator" element={<PasswordGeneratorPage />} />
          <Route path="tools/word-counter" element={<WordCounterPage />} />
          <Route path="tools/unit-converter" element={<UnitConverterPage />} />
          <Route path="about" element={<LegalPage pageSlug="about" />} />
          <Route path="privacy" element={<LegalPage pageSlug="privacy" />} />
          <Route path="terms" element={<LegalPage pageSlug="terms" />} />
          <Route path="contact" element={<LegalPage pageSlug="contact" />} />
          <Route path="cookies" element={<LegalPage pageSlug="cookies" />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Shell>
    </I18nProvider>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <ConsentProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<RootLanguageRedirect />} />
            {SITE_CONFIG.i18n.supported.map((code) => (
              <Route
                key={code}
                path={`/${code}/*`}
                element={<LocalizedRouter lang={code} />}
              />
            ))}
            <Route path="*" element={<LegacyPathRedirect />} />
          </Routes>
        </BrowserRouter>
      </ConsentProvider>
    </ThemeProvider>
  );
}

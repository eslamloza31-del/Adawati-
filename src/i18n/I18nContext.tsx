import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useState,
} from 'react';
import { SITE_CONFIG, type SupportedLang } from '../config/site';
import type { LocaleDictionary } from './types';

type LocaleLoader = () => Promise<{ default: LocaleDictionary }>;

const LOCALE_LOADERS: Record<SupportedLang, LocaleLoader> = {
  ar: () => import('./locales/ar.json') as Promise<{ default: LocaleDictionary }>,
  en: () => import('./locales/en.json') as Promise<{ default: LocaleDictionary }>,
  fr: () => import('./locales/fr.json') as Promise<{ default: LocaleDictionary }>,
  es: () => import('./locales/es.json') as Promise<{ default: LocaleDictionary }>,
  tr: () => import('./locales/tr.json') as Promise<{ default: LocaleDictionary }>,
  id: () => import('./locales/id.json') as Promise<{ default: LocaleDictionary }>,
};

const localeCache = new Map<SupportedLang, LocaleDictionary>();

interface I18nContextValue {
  lang: SupportedLang;
  dir: 'rtl' | 'ltr';
  t: LocaleDictionary | null;
  isLoading: boolean;
  setLanguage: (nextLang: SupportedLang) => void;
}

const I18nContext = createContext<I18nContextValue>({
  lang: SITE_CONFIG.i18n.defaultLang,
  dir: 'ltr',
  t: null,
  isLoading: true,
  setLanguage: () => {},
});

export function I18nProvider({
  lang,
  children,
}: {
  lang: SupportedLang;
  children: React.ReactNode;
}) {
  const [dict, setDict] = useState<LocaleDictionary | null>(() => localeCache.get(lang) ?? null);
  const [isLoading, setIsLoading] = useState<boolean>(() => !localeCache.has(lang));

  const langMeta = SITE_CONFIG.i18n.languages[lang];

  useLayoutEffect(() => {
    document.documentElement.lang = langMeta.code;
    document.documentElement.dir = langMeta.dir;
  }, [langMeta.code, langMeta.dir]);

  useEffect(() => {
    try {
      localStorage.setItem(SITE_CONFIG.i18n.storageKey, lang);
    } catch {
      // ignore storage failure in private browsing
    }

    const cached = localeCache.get(lang);
    if (cached) {
      setDict(cached);
      setIsLoading(false);
      return;
    }

    let cancelled = false;
    setIsLoading(true);
    LOCALE_LOADERS[lang]()
      .then((mod) => {
        localeCache.set(lang, mod.default);
        if (!cancelled) {
          setDict(mod.default);
          setIsLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [lang, langMeta]);

  const setLanguage = useCallback((nextLang: SupportedLang) => {
    try {
      localStorage.setItem(SITE_CONFIG.i18n.storageKey, nextLang);
    } catch {
      // ignore
    }
  }, []);

  return (
    <I18nContext.Provider
      value={{
        lang,
        dir: langMeta.dir,
        t: dict,
        isLoading,
        setLanguage,
      }}
    >
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  return useContext(I18nContext);
}

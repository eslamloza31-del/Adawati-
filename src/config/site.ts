export type SupportedLang = 'ar' | 'en' | 'fr' | 'es' | 'tr' | 'id';

export type ToolCategory = 'privacy' | 'media' | 'text' | 'utilities';

export type ToolSlug =
  | 'temp-mail'
  | 'qr-generator'
  | 'image-compressor'
  | 'password-generator'
  | 'word-counter'
  | 'unit-converter';

export type LegalSlug = 'about' | 'privacy' | 'terms' | 'contact' | 'cookies';

export interface LanguageMeta {
  code: SupportedLang;
  nativeName: string;
  englishName: string;
  dir: 'rtl' | 'ltr';
  hreflang: string;
  ogLocale: string;
}

export interface ToolMeta {
  id: ToolSlug;
  slug: ToolSlug;
  category: ToolCategory;
  iconName: 'Mail' | 'QrCode' | 'ImageDown' | 'KeyRound' | 'FileText' | 'ArrowLeftRight';
  accentClass: string;
  popular?: boolean;
  related: ToolSlug[];
}

const configuredPublisherId =
  (import.meta as ImportMeta & { env?: Record<string, string | undefined> }).env
    ?.VITE_ADSENSE_PUBLISHER_ID?.trim() ?? '';

export const SITE_CONFIG = {
  brand: {
    id: 'adawati',
    defaultName: 'Adawati',
    arabicName: 'أدواتي',
    domain: 'https://adawati.app',
    contactEmail: 'adawati.contact@gmail.com',
  },
  theme: {
    primaryColor: '#2563EB',
    primaryHover: '#1D4ED8',
    storageKey: 'adawati_theme',
  },
  i18n: {
    defaultLang: 'en' as SupportedLang,
    storageKey: 'adawati_lang',
    supported: ['ar', 'en', 'fr', 'es', 'tr', 'id'] as SupportedLang[],
    languages: {
      ar: {
        code: 'ar',
        nativeName: 'العربية',
        englishName: 'Arabic',
        dir: 'rtl',
        hreflang: 'ar',
        ogLocale: 'ar_AR',
      },
      en: {
        code: 'en',
        nativeName: 'English',
        englishName: 'English',
        dir: 'ltr',
        hreflang: 'en',
        ogLocale: 'en_US',
      },
      fr: {
        code: 'fr',
        nativeName: 'Français',
        englishName: 'French',
        dir: 'ltr',
        hreflang: 'fr',
        ogLocale: 'fr_FR',
      },
      es: {
        code: 'es',
        nativeName: 'Español',
        englishName: 'Spanish',
        dir: 'ltr',
        hreflang: 'es',
        ogLocale: 'es_ES',
      },
      tr: {
        code: 'tr',
        nativeName: 'Türkçe',
        englishName: 'Turkish',
        dir: 'ltr',
        hreflang: 'tr',
        ogLocale: 'tr_TR',
      },
      id: {
        code: 'id',
        nativeName: 'Bahasa Indonesia',
        englishName: 'Indonesian',
        dir: 'ltr',
        hreflang: 'id',
        ogLocale: 'id_ID',
      },
    } as Record<SupportedLang, LanguageMeta>,
  },
  apis: {
    mailTmBaseUrl: '/api/mailtm',
    mailTmMaxReqPerSec: 8,
    mailTmPollIntervalMs: 10000,
    mailTmAttributionUrl: 'https://mail.tm',
  },
  ads: {
    enabled: false,
    publisherId: configuredPublisherId,
    slots: {
      topBanner: { id: 'top-banner', minHeightPx: 90 },
      inFeed: { id: 'in-feed', minHeightPx: 100 },
      toolBottom: { id: 'tool-bottom', minHeightPx: 100 },
    },
  },
  consent: {
    storageKey: 'adawati_cookie_consent',
  },
  tools: [
    {
      id: 'temp-mail',
      slug: 'temp-mail',
      category: 'privacy',
      iconName: 'Mail',
      accentClass: 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60',
      popular: true,
      related: ['password-generator', 'qr-generator', 'word-counter'],
    },
    {
      id: 'qr-generator',
      slug: 'qr-generator',
      category: 'utilities',
      iconName: 'QrCode',
      accentClass: 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60',
      popular: true,
      related: ['image-compressor', 'password-generator', 'unit-converter'],
    },
    {
      id: 'image-compressor',
      slug: 'image-compressor',
      category: 'media',
      iconName: 'ImageDown',
      accentClass: 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60',
      popular: true,
      related: ['qr-generator', 'word-counter', 'unit-converter'],
    },
    {
      id: 'password-generator',
      slug: 'password-generator',
      category: 'privacy',
      iconName: 'KeyRound',
      accentClass: 'text-sky-600 dark:text-sky-400 bg-sky-50 dark:bg-sky-950/60',
      popular: true,
      related: ['temp-mail', 'qr-generator', 'word-counter'],
    },
    {
      id: 'word-counter',
      slug: 'word-counter',
      category: 'text',
      iconName: 'FileText',
      accentClass: 'text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800/80',
      related: ['unit-converter', 'password-generator', 'qr-generator'],
    },
    {
      id: 'unit-converter',
      slug: 'unit-converter',
      category: 'utilities',
      iconName: 'ArrowLeftRight',
      accentClass: 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60',
      related: ['word-counter', 'image-compressor', 'qr-generator'],
    },
  ] as ToolMeta[],
  legalPages: ['about', 'privacy', 'terms', 'contact', 'cookies'] as LegalSlug[],
};

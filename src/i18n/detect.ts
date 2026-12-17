import { SITE_CONFIG, type SupportedLang } from '../config/site';

export function isSupportedLang(value: string | undefined | null): value is SupportedLang {
  return Boolean(value && SITE_CONFIG.i18n.supported.includes(value as SupportedLang));
}

export function detectBrowserLanguage(
  navigatorLanguages?: readonly string[] | null,
  navigatorLanguage?: string | null,
  storedLang?: string | null
): SupportedLang {
  if (isSupportedLang(storedLang)) {
    return storedLang;
  }

  const candidates: string[] = [];
  if (navigatorLanguages && navigatorLanguages.length > 0) {
    candidates.push(...navigatorLanguages);
  }
  if (navigatorLanguage) {
    candidates.push(navigatorLanguage);
  }

  for (const raw of candidates) {
    const base = raw.toLowerCase().split(/[-_]/)[0];
    if (isSupportedLang(base)) {
      return base;
    }
  }

  return SITE_CONFIG.i18n.defaultLang;
}

export function buildLocalizedPath(lang: SupportedLang, subPath: string): string {
  const clean = subPath.replace(/^\/+/, '');
  return clean ? `/${lang}/${clean}` : `/${lang}/`;
}

export function stripLanguagePrefix(pathname: string): {
  lang: SupportedLang | null;
  rest: string;
} {
  const normalized = pathname.startsWith('/') ? pathname : `/${pathname}`;
  const segments = normalized.split('/').filter(Boolean);
  const first = segments[0];
  if (isSupportedLang(first)) {
    return {
      lang: first,
      rest: segments.slice(1).join('/'),
    };
  }
  return {
    lang: null,
    rest: segments.join('/'),
  };
}

import type { SupportedLang, ToolSlug } from '../../config/site';
import type { GuideArticle } from './types';

const guideCache = new Map<SupportedLang, GuideArticle[]>();

export async function loadGuidesForLang(lang: SupportedLang): Promise<GuideArticle[]> {
  const cached = guideCache.get(lang);
  if (cached) return cached;

  let mod: { guides: GuideArticle[] };
  switch (lang) {
    case 'ar':
      mod = await import('./ar');
      break;
    case 'fr':
      mod = await import('./fr');
      break;
    case 'es':
      mod = await import('./es');
      break;
    case 'tr':
      mod = await import('./tr');
      break;
    case 'id':
      mod = await import('./id');
      break;
    case 'en':
    default:
      mod = await import('./en');
      break;
  }

  guideCache.set(lang, mod.guides);
  return mod.guides;
}

export async function getGuideBySlug(
  lang: SupportedLang,
  slug: string
): Promise<GuideArticle | undefined> {
  const list = await loadGuidesForLang(lang);
  return list.find((item) => item.slug === slug);
}

export async function getGuidesForTool(
  lang: SupportedLang,
  toolId: ToolSlug
): Promise<GuideArticle[]> {
  const list = await loadGuidesForLang(lang);
  return list.filter((item) => item.toolId === toolId);
}

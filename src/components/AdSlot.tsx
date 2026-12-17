import { SITE_CONFIG } from '../config/site';
import { useI18n } from '../i18n/I18nContext';
import { isAdPlacementReady } from '../utils/ads';

type AdPlacement = keyof typeof SITE_CONFIG.ads.slots;

export function AdSlot({
  placement,
  className = '',
}: {
  placement: AdPlacement;
  className?: string;
}) {
  const { t } = useI18n();
  if (!t || !isAdPlacementReady(SITE_CONFIG.ads)) {
    return null;
  }

  const slot = SITE_CONFIG.ads.slots[placement];

  return (
    <aside
      aria-label={t.ads.label}
      data-ad-slot={slot.id}
      data-ad-client={SITE_CONFIG.ads.publisherId}
      style={{ minHeight: `${slot.minHeightPx}px` }}
      className={`w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/60 px-4 py-3 flex items-center justify-center text-center ${className}`}
    />
  );
}

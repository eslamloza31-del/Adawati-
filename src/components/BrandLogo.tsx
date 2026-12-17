import { useTheme } from '../context/ThemeContext';
import { useI18n } from '../i18n/I18nContext';

const LIGHT_LOGO_WEBP = '/assets/brand/adawati-logo-light.webp';
const LIGHT_LOGO_PNG = '/assets/brand/adawati-logo-light.png';
const DARK_LOGO_WEBP = '/assets/brand/adawati-logo-dark.webp';
const DARK_LOGO_PNG = '/assets/brand/adawati-logo-dark.png';

interface BrandLogoProps {
  variant?: 'header' | 'footer';
}

export function BrandLogo({ variant = 'header' }: BrandLogoProps) {
  const { t } = useI18n();
  const { theme } = useTheme();
  const alt = t ? t.meta.brandName : 'Adawati';

  if (variant === 'footer') {
    if (theme === 'dark') {
      return (
        <span className="inline-flex items-center">
          <picture>
            <source type="image/webp" srcSet={DARK_LOGO_WEBP} />
            <img
              src={DARK_LOGO_PNG}
              alt={alt}
              width={640}
              height={360}
              loading="lazy"
              decoding="async"
              className="block w-44 sm:w-52 h-auto max-w-full rounded-xl border border-slate-800/90 shadow-md object-cover select-none"
            />
          </picture>
        </span>
      );
    }

    return (
      <span className="inline-flex items-center">
        <picture>
          <source type="image/webp" srcSet={LIGHT_LOGO_WEBP} />
          <img
            src={LIGHT_LOGO_PNG}
            alt={alt}
            width={600}
            height={200}
            loading="lazy"
            decoding="async"
            className="block h-10 sm:h-11 w-auto max-w-full object-contain select-none"
          />
        </picture>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center rounded-lg dark:bg-slate-50 dark:px-2.5 dark:py-1 dark:ring-1 dark:ring-slate-700/60 dark:shadow-xs transition-colors">
      <picture>
        <source type="image/webp" srcSet={LIGHT_LOGO_WEBP} />
        <img
          src={LIGHT_LOGO_PNG}
          alt={alt}
          width={600}
          height={200}
          loading="eager"
          decoding="async"
          fetchPriority="high"
          className="h-8 sm:h-9 dark:h-7 dark:sm:h-8 w-auto max-w-full object-contain select-none"
        />
      </picture>
    </span>
  );
}

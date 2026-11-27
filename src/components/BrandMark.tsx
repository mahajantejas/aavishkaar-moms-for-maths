import { UI_TEXT, type Lang } from '../i18n';
import type { BrandLogos } from '../types';

interface BrandMarkProps {
  logos: BrandLogos;
  lang?: Lang;
  variant?: 'header' | 'hero' | 'footer';
  onClick?: () => void;
}

export function BrandMark({ logos, lang = 'en', variant = 'header', onClick }: BrandMarkProps) {
  const t = UI_TEXT[lang];

  if (variant === 'header') {
    if (logos.momsForMathLogo) {
      return (
        <button
          type="button"
          onClick={onClick}
          className="flex items-center gap-3 text-left shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 rounded-md"
        >
          <img
            src={logos.momsForMathLogo}
            alt="Moms for Math"
            referrerPolicy="no-referrer"
            className="h-9 w-auto max-w-[150px] object-contain"
          />
        </button>
      );
    }

    return (
      <button
        type="button"
        onClick={onClick}
        className="font-display text-base sm:text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 rounded-md"
      >
        {t.brandTitle}
      </button>
    );
  }

  if (variant === 'hero') {
    return (
      <div className="flex flex-wrap items-center gap-4">
        {logos.momsForMathLogo ? (
          <img
            src={logos.momsForMathLogo}
            alt="Moms for Math"
            referrerPolicy="no-referrer"
            className="h-12 sm:h-14 w-auto max-w-[220px] object-contain"
          />
        ) : (
          <span className="font-display text-xl font-bold tracking-tight text-slate-900">
            {t.brandTitle}
          </span>
        )}
        <span className="text-slate-300 select-none" aria-hidden="true">
          |
        </span>
        {logos.aavishkaarLogo ? (
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-500">{t.anInitiativeBy}</span>
            <img
              src={logos.aavishkaarLogo}
              alt="Aavishkaar"
              referrerPolicy="no-referrer"
              className="h-8 sm:h-9 w-auto max-w-[140px] object-contain"
            />
          </div>
        ) : (
          <span className="text-sm font-medium text-slate-600">
            {t.anInitiativeBy} <strong className="font-semibold text-slate-900">{t.aavishkaar}</strong>
          </span>
        )}
      </div>
    );
  }

  // Footer variant
  return (
    <div className="flex flex-wrap items-center gap-4">
      {logos.momsForMathLogo ? (
        <img
          src={logos.momsForMathLogo}
          alt="Moms for Math"
          referrerPolicy="no-referrer"
          className="h-8 w-auto max-w-[150px] object-contain"
        />
      ) : (
        <span className="font-display text-sm font-bold text-slate-900">{t.brandTitle}</span>
      )}
      <span className="text-xs text-slate-500">·</span>
      {logos.aavishkaarLogo ? (
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500">{t.aavishkaar}</span>
          <img
            src={logos.aavishkaarLogo}
            alt="Aavishkaar"
            referrerPolicy="no-referrer"
            className="h-6 w-auto max-w-[120px] object-contain"
          />
        </div>
      ) : (
        <span className="text-xs text-slate-600">{t.developedBy}</span>
      )}
    </div>
  );
}

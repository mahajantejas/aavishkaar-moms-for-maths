import { UI_TEXT, type Lang } from '../i18n';
import type { BrandLogos } from '../types';

interface BrandMarkProps {
  logos: BrandLogos;
  lang?: Lang;
  variant?: 'header' | 'hero' | 'footer';
  onClick?: () => void;
}

/** "Moms for Math" wordmark: script flourish + bold Montserrat, in brand colours. */
function Wordmark({ lang, size }: { lang: Lang; size: 'sm' | 'md' | 'lg'; }) {
  const t = UI_TEXT[lang];
  const sizes = {
    sm: 'text-lg',
    md: 'text-xl sm:text-2xl',
    lg: 'text-2xl sm:text-3xl',
  } as const;

  if (lang === 'hi') {
    return (
      <span className={`font-hand font-bold leading-none text-brand ${sizes[size]}`}>
        {t.brandTitle}
      </span>
    );
  }

  return (
    <span className={`inline-flex items-baseline gap-1.5 leading-none ${sizes[size]}`}>
      <span className="font-script text-brand text-[1.05em] -rotate-3 inline-block">Moms</span>
      <span className="font-hand text-onyx-soft text-[0.7em]">for</span>
      <span className="font-display font-extrabold tracking-tight text-onyx">MATH</span>
    </span>
  );
}

export function BrandMark({ logos, lang = 'en', variant = 'header', onClick }: BrandMarkProps) {
  const t = UI_TEXT[lang];

  if (variant === 'header') {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={t.brandTitle}
        className="flex items-center gap-2 sm:gap-3 text-left min-w-0 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      >
        {logos.momsForMathLogo ? (
          <img
            src={logos.momsForMathLogo}
            alt="Moms for Math"
            referrerPolicy="no-referrer"
            className="h-6 sm:h-8 w-auto object-contain shrink-0"
          />
        ) : (
          <Wordmark lang={lang} size="sm" />
        )}
        {logos.aavishkaarLogo && (
          <>
            <span className="block h-6 sm:h-7 w-px bg-onyx/15 shrink-0" aria-hidden="true" />
            <img
              src={logos.aavishkaarLogo}
              alt="Aavishkaar"
              className="block h-6 sm:h-8 w-auto object-contain shrink-0"
            />
          </>
        )}
      </button>
    );
  }

  if (variant === 'hero') {
    return (
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        {logos.momsForMathLogo ? (
          <img
            src={logos.momsForMathLogo}
            alt="Moms for Math"
            referrerPolicy="no-referrer"
            className="h-12 sm:h-14 w-auto max-w-[220px] object-contain"
          />
        ) : (
          <Wordmark lang={lang} size="lg" />
        )}
        <span className="font-hand text-sm text-onyx-soft">
          {t.anInitiativeBy}{' '}
          {logos.aavishkaarLogo ? null : <strong className="font-semibold text-onyx">{t.aavishkaar}</strong>}
        </span>
        {logos.aavishkaarLogo && (
          <img
            src={logos.aavishkaarLogo}
            alt="Aavishkaar"
            className="h-9 sm:h-11 w-auto object-contain"
          />
        )}
      </div>
    );
  }

  // Footer variant (sits on the onyx footer, so uses the white logos)
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
      {logos.momsForMathLogoWhite && (
        <>
          <img src={logos.momsForMathLogoWhite} alt="Moms for Math" className="h-8 w-auto object-contain" />
          <span className="h-8 w-px bg-white/25" aria-hidden="true" />
        </>
      )}
      {logos.aavishkaarLogoWhite || logos.aavishkaarLogo ? (
        <img
          src={logos.aavishkaarLogoWhite || logos.aavishkaarLogo}
          alt="Aavishkaar"
          className="h-10 w-auto object-contain"
        />
      ) : (
        <span className="text-sm font-semibold text-white">{t.developedBy}</span>
      )}
    </div>
  );
}

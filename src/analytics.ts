// Privacy-first usage analytics (Google Analytics 4, Consent Mode denied).
//
// - Consent Mode defaults every storage type to 'denied' before the tag loads,
//   so GA4 sends cookieless pings and sets, reads or accesses no cookies.
//   No cookie banner is needed.
// - No login, no user ID, Google signals and ad personalisation off.
//   Only the 6 events below are sent.
// - If VITE_GA_MEASUREMENT_ID is blank (local dev, previews) nothing loads.
//
// Caveat: GA4 makes consent-denied events fully reportable only once
// behavioural modelling activates, which needs consenting users and volume.
// Expect thin GA4 standard reports; use Cloudflare Web Analytics for visits,
// and DebugView / Realtime to verify events.
//
// Events (see the Hosting, Content & Metrics plan, section 3):
//   page_view        automatic, once per site load
//   library_searched query (cleaned), results_count
//   library_filtered grade, domain, outcome
//   game_opened      game_id, grade ("Grade 3" or "Grades 1-5"), domain
//   video_opened     game_id, platform (youtube | instagram), mode (inline | external)
//   resource_opened  game_id, section (materials | how_to_play), resource_index (1-based), resource_host
// Every event also carries `lang` (en | hi), the UI language.

const MEASUREMENT_ID = ((import.meta.env.VITE_GA_MEASUREMENT_ID as string | undefined) || '').trim();

type Props = Record<string, string | number | boolean | null>;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

let started = false;
let currentLang = 'en';

export function initAnalytics(lang: string): void {
  currentLang = lang;
  if (started || !MEASUREMENT_ID || typeof window === 'undefined') return;
  started = true;

  window.dataLayer = window.dataLayer || [];
  // gtag must push the `arguments` object itself, not an array copy.
  window.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments);
  };

  // Must run before 'config' so no cookie is ever written.
  window.gtag('consent', 'default', {
    analytics_storage: 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  });
  window.gtag('js', new Date());
  window.gtag('config', MEASUREMENT_ID, {
    send_page_view: true,
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    lang,
  });

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(MEASUREMENT_ID)}`;
  document.head.appendChild(script);
}

function capture(event: string, props: Props): void {
  if (!started || !window.gtag) return;
  try {
    window.gtag('event', event, { ...props, lang: currentLang });
  } catch {
    // Analytics must never break the library.
  }
}

/** Keeps the `lang` property on every later event in sync with the UI toggle. */
export function setAnalyticsLang(lang: string): void {
  currentLang = lang;
}

/**
 * Search text is typed by users and could, rarely, contain a phone number or a
 * name. Lower-case it, drop digit runs of 6 or more, collapse spaces and cap
 * at 60 characters before it leaves the browser.
 */
export function cleanSearchQuery(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/\d{6,}/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 60);
}

export function trackSearch(rawQuery: string, resultsCount: number): void {
  const query = cleanSearchQuery(rawQuery);
  if (!query) return;
  capture('library_searched', { query, results_count: resultsCount });
}

export function trackFilter(filters: { grade: string; domain: string; outcome: string }): void {
  capture('library_filtered', {
    grade: filters.grade || null,
    domain: filters.domain || null,
    outcome: filters.outcome || null,
  });
}

/** `grade` is the game's grade label, e.g. "Grade 3" or "Grades 1-5" (see gradesForAnalytics). */
export function trackGameOpened(game: { id: string; grade: string; topic: string }): void {
  capture('game_opened', { game_id: game.id, grade: game.grade || null, domain: game.topic || null });
}

export function trackVideoOpened(
  gameId: string,
  platform: 'youtube' | 'instagram',
  mode: 'inline' | 'external'
): void {
  capture('video_opened', { game_id: gameId, platform, mode });
}

export function trackResourceOpened(
  gameId: string,
  section: 'materials' | 'how_to_play',
  index: number,
  url: string
): void {
  let host = '';
  try {
    host = new URL(url).hostname;
  } catch {
    // ignore
  }
  capture('resource_opened', { game_id: gameId, section, resource_index: index + 1, resource_host: host || null });
}

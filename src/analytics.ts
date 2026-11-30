// Privacy-first usage analytics (PostHog, cookieless).
//
// - No cookies, localStorage or sessionStorage (cookieless_mode: 'always').
//   Unique visitors are counted by PostHog with a server-side hash that
//   rotates daily, so no cookie banner is needed.
// - No login, no identify(), no person profiles, no autocapture, no session
//   recording. Only the 5 events below are sent.
// - If VITE_POSTHOG_KEY is blank (local dev, previews) nothing is loaded or sent.
//
// PostHog project setup (one-time): Settings → Project → Web analytics →
// turn on "Cookieless server hash mode"; also turn on "Discard client IP data".
// Without the hash setting PostHog ignores cookieless events.
//
// Events (see the Hosting, Content & Metrics plan, section 3):
//   $pageview        automatic, once per site load
//   library_searched query (cleaned), results_count
//   library_filtered grade, domain, outcome
//   game_opened      game_id, grade, domain
//   video_opened     game_id, platform (youtube | instagram), mode (inline | external)
// Every event also carries `lang` (en | hi), the UI language.

const KEY = ((import.meta.env.VITE_POSTHOG_KEY as string | undefined) || '').trim();
const HOST =
  ((import.meta.env.VITE_POSTHOG_HOST as string | undefined) || '').trim() ||
  'https://us.i.posthog.com';

type Props = Record<string, string | number | boolean | null>;

interface PostHogStub {
  capture: (event: string, props?: Props) => void;
  register: (props: Props) => void;
}

declare global {
  interface Window {
    posthog?: PostHogStub;
  }
}

let started = false;

/**
 * Loads PostHog without an npm dependency, using the same queue-stub pattern
 * as PostHog's official HTML snippet: calls made before the script arrives are
 * queued on window.posthog and replayed by array.js once it loads.
 */
export function initAnalytics(lang: string): void {
  if (started || !KEY || typeof window === 'undefined') return;
  started = true;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const stub: any = [];
  stub._i = [];
  stub.__SV = 1;
  for (const method of ['capture', 'register', 'unregister', 'set_config', 'opt_out_capturing']) {
    stub[method] = (...args: unknown[]) => stub.push([method, ...args]);
  }
  stub.init = (token: string, config: object, name?: string) => stub._i.push([token, config, name]);
  stub.toString = () => 'posthog (stub)';
  window.posthog = stub;

  stub.init(KEY, {
    api_host: HOST,
    defaults: '2026-01-30',
    cookieless_mode: 'always',
    person_profiles: 'never',
    autocapture: false,
    capture_pageview: true,
    capture_pageleave: false,
    disable_session_recording: true,
    disable_surveys: true,
    advanced_disable_feature_flags: true,
    respect_dnt: true,
  });
  stub.register({ lang });

  const script = document.createElement('script');
  script.async = true;
  script.crossOrigin = 'anonymous';
  script.src = `${HOST.replace('.i.posthog.com', '-assets.i.posthog.com')}/static/array.js`;
  document.head.appendChild(script);
}

function capture(event: string, props: Props): void {
  if (!started || !window.posthog) return;
  try {
    window.posthog.capture(event, props);
  } catch {
    // Analytics must never break the library.
  }
}

/** Keeps the `lang` property on every later event in sync with the UI toggle. */
export function setAnalyticsLang(lang: string): void {
  if (!started || !window.posthog) return;
  window.posthog.register({ lang });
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

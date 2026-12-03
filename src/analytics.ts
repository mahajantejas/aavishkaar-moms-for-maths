// Privacy-first usage analytics (PostHog, cookieless mode).
//
// - cookieless_mode: 'always' — PostHog writes nothing to cookies, localStorage
//   or sessionStorage. Unique daily visitors are counted with a privacy-preserving
//   hash computed on PostHog's servers. No cookie banner is needed.
// - Requires "Cookieless server hash mode" ON in PostHog → Settings → Project →
//   Web analytics, otherwise PostHog drops these events.
// - No login, no identify(), no person profiles, no autocapture, no session
//   replay, no surveys. Only the events below are sent.
// - If VITE_POSTHOG_KEY is blank (local dev, previews) nothing loads.
//
// Every event is stored and reportable as-is: no volume threshold or modelling.
// Known limit: without cookies, the same person on different days or devices
// counts as different visitors, so there is no reliable returning-visitor count.
//
// The SDK is loaded from PostHog's CDN with the official stub pattern, so there is
// no npm dependency. Calls made before it finishes loading are queued and replayed.
//
// Events (see the Hosting, Content & Metrics plan, section 3):
//   $pageview        once per site load (PostHog adds URL, referrer, device; no GeoIP in cookieless mode)
//   library_searched query (cleaned), results_count
//   library_filtered grade, domain, outcome
//   game_opened      game_id, game_title, grade ("Grade 3" or "Grades 1-5"), domain
//   video_opened     game_id, game_title, platform (youtube | instagram), mode (inline | external)
//   resource_opened  game_id, game_title, section (materials | how_to_play), resource_index (1-based), resource_host
// Every event also carries `lang` (en | hi), the UI language.

import { getPrimaryTitle, type Game } from './types';

const POSTHOG_KEY = ((import.meta.env.VITE_POSTHOG_KEY as string | undefined) || '').trim();
const POSTHOG_HOST = (
  (import.meta.env.VITE_POSTHOG_HOST as string | undefined) || 'https://us.i.posthog.com'
)
  .trim()
  .replace(/\/+$/, '');

type Props = Record<string, string | number | boolean | null>;

// Minimal shape of the PostHog stub / loaded SDK that this file uses.
type PostHogLike = {
  capture: (event: string, props?: Props) => void;
  __SV?: number;
};

declare global {
  interface Window {
    posthog?: PostHogLike;
  }
}

let started = false;
let currentLang = 'en';

/**
 * Installs the PostHog queueing stub and loads array.js from PostHog's asset CDN.
 * Mirrors PostHog's official HTML snippet: method calls are pushed onto the stub
 * as [method, ...args] and `init` args go into `_i`; array.js replays both.
 */
function loadPostHog(key: string, config: Record<string, unknown>): void {
  type Stub = unknown[] & Record<string, unknown>;
  const existing = window.posthog as unknown as Stub | undefined;
  if (existing && (existing as unknown as PostHogLike).__SV) return;

  const stub = (existing || []) as Stub;
  stub._i = (stub._i as unknown[]) || [];
  for (const method of ['capture', 'register', 'opt_out_capturing', 'opt_in_capturing']) {
    stub[method] = (...args: unknown[]) => {
      stub.push([method, ...args]);
    };
  }
  (stub._i as unknown[]).push([key, config, undefined]);
  stub.__SV = 1;
  window.posthog = stub as unknown as PostHogLike;

  const script = document.createElement('script');
  script.type = 'text/javascript';
  script.crossOrigin = 'anonymous';
  script.async = true;
  script.src = `${POSTHOG_HOST.replace('.i.posthog.com', '-assets.i.posthog.com')}/static/array.js`;
  document.head.appendChild(script);
}

export function initAnalytics(lang: string): void {
  currentLang = lang;
  if (started || !POSTHOG_KEY || typeof window === 'undefined') return;
  started = true;

  loadPostHog(POSTHOG_KEY, {
    api_host: POSTHOG_HOST,
    cookieless_mode: 'always',
    person_profiles: 'identified_only', // we never identify, so no profiles are created
    capture_pageview: false, // sent manually below so it carries `lang`
    capture_pageleave: false,
    autocapture: false,
    disable_session_recording: true,
    disable_surveys: true,
    enable_heatmaps: false,
    capture_dead_clicks: false,
    capture_performance: false,
    advanced_disable_feature_flags: true,
  });

  // One $pageview per site load (the app has no client-side routes), with `lang`.
  capture('$pageview', {});
}

function capture(event: string, props: Props): void {
  if (!started || !window.posthog) return;
  try {
    window.posthog.capture(event, { ...props, lang: currentLang });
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

/** English title for reports, so "top games" reads as names, not IDs. Capped at 100 chars. */
function gameTitle(game: Game): string {
  return getPrimaryTitle(game).title.slice(0, 100);
}

/** `grade` is the game's grade label, e.g. "Grade 3" or "Grades 1-5" (see gradesForAnalytics). */
export function trackGameOpened(game: Game, grade: string): void {
  capture('game_opened', {
    game_id: game.id,
    game_title: gameTitle(game),
    grade: grade || null,
    domain: game.topic || null,
  });
}

export function trackVideoOpened(
  game: Game,
  platform: 'youtube' | 'instagram',
  mode: 'inline' | 'external'
): void {
  capture('video_opened', { game_id: game.id, game_title: gameTitle(game), platform, mode });
}

export function trackResourceOpened(
  game: Game,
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
  capture('resource_opened', { game_id: game.id, game_title: gameTitle(game), section, resource_index: index + 1, resource_host: host || null });
}

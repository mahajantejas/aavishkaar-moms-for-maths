// Loads the games library from the "Library" tab of the Games Compendium sheet.
//
// The sheet is published to the web as CSV (File → Share → Publish to web →
// Library → CSV) and its URL is set as VITE_LIBRARY_CSV_URL. On every page load
// the site fetches that CSV, so a row flipped to "Live" shows up within minutes
// with no redeploy. If Google is slow or down, or the URL is not set, the site
// falls back to the snapshot bundled at build time (src/data/library.csv).

import bundledCsv from './data/library.csv?raw';
import {
  compareGrades,
  extractYouTubeId,
  parseGrades,
  type FilterOptions,
  type Game,
} from './types';

const CSV_URL: string = (import.meta.env.VITE_LIBRARY_CSV_URL as string | undefined)?.trim() || '';
const FETCH_TIMEOUT_MS = 6000;

// Header names in the Library tab. Matching is case- and space-insensitive, so
// the content team can reorder columns freely.
const COL = {
  status: 'status',
  grade: 'grade',
  domain: 'domain',
  concept: 'concept (english)',
  title: 'game title (english)',
  youtube: 'youtube link',
  instagram: 'instagram link',
  titleHi: 'game title (hindi)',
  conceptHi: 'concept (hindi)',
  materials: 'materials',
  howToPlay: 'how to play',
  notes: 'notes',
  materialsLinks: 'materials link',
  howToPlayLinks: 'how to play link',
  // Earlier name for the Materials link column, still accepted.
  resourceLegacy: 'resource link',
  addedOn: 'added on',
} as const;

/** RFC 4180 CSV parser: handles quoted fields, escaped quotes and newlines in cells. */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;
  const src = text.replace(/^﻿/, '');

  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (inQuotes) {
      if (ch === '"') {
        if (src[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && src[i + 1] === '\n') i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }
  if (field !== '' || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows.filter((r) => r.some((cell) => cell.trim() !== ''));
}

function extractInstagramCode(url: string): string | null {
  const match = url.match(/instagram\.com\/(?:[^/]+\/)?(?:p|reel|reels|tv)\/([A-Za-z0-9_-]+)/i);
  return match ? match[1] : null;
}

function cleanUrl(value: string, allowedHost: RegExp): string {
  const url = value.trim();
  if (!url) return '';
  try {
    const parsed = new URL(url);
    return allowedHost.test(parsed.hostname) ? url : '';
  } catch {
    return '';
  }
}

/**
 * Materials link / How to play link cell: one or more http(s) links (e.g. a Google Drive PDF),
 * separated by new lines, spaces or commas. Anything that is not a valid
 * http(s) URL is dropped so a typo never renders a broken button.
 */
function parseResourceLinks(cell: string): string[] {
  const out: string[] = [];
  for (const part of cell.split(/[\s,]+/)) {
    if (!part) continue;
    try {
      const u = new URL(part);
      if ((u.protocol === 'https:' || u.protocol === 'http:') && !out.includes(u.href)) out.push(u.href);
    } catch {
      // not a URL; ignore
    }
  }
  return out;
}

/**
 * Stable ID for a game, derived from its video link so analytics history and
 * shared links survive edits to titles, grades or row order.
 */
function deriveGameId(youtubeUrl: string, instagramUrl: string): string | null {
  const yt = youtubeUrl ? extractYouTubeId(youtubeUrl) : null;
  if (yt) return `yt-${yt}`;
  const ig = instagramUrl ? extractInstagramCode(instagramUrl) : null;
  if (ig) return `ig-${ig}`;
  return null;
}

/**
 * Converts Library rows into games. Only rows with Status = Live and a valid
 * YouTube or Instagram link are shown. Rows sharing the same video (one video
 * teaching several concepts) are merged into one game card. The Grade cell
 * may list several grades; merged rows combine their grades too.
 */
export function rowsToGames(rows: string[][]): Game[] {
  if (rows.length < 2) return [];
  const header = rows[0].map((h) => h.trim().toLowerCase().replace(/\s+/g, ' '));
  const idx = (name: string) => header.indexOf(name);
  const cols = Object.fromEntries(
    Object.entries(COL).map(([key, name]) => [key, idx(name)])
  ) as Record<keyof typeof COL, number>;

  const byId = new Map<string, Game>();
  const order: string[] = [];

  rows.slice(1).forEach((r, rowIndex) => {
    const get = (key: keyof typeof COL) => (cols[key] >= 0 ? (r[cols[key]] || '').trim() : '');

    if (get('status').toLowerCase() !== 'live') return;

    const youtubeUrl = cleanUrl(get('youtube'), /(^|\.)(youtube\.com|youtu\.be)$/i);
    const instagramUrl = cleanUrl(get('instagram'), /(^|\.)instagram\.com$/i);
    const id = deriveGameId(youtubeUrl, instagramUrl);
    if (!id) return;

    const concept = get('concept');
    const conceptHi = get('conceptHi');
    const materialsLinks = parseResourceLinks(get('materialsLinks') || get('resourceLegacy'));
    const howToPlayLinks = parseResourceLinks(get('howToPlayLinks'));
    const grades = parseGrades(get('grade'));
    const existing = byId.get(id);
    if (existing) {
      // Same video on several rows (e.g. one row per grade): the card suits every grade listed.
      const merged = new Set([...existing.grades, ...grades]);
      existing.grades = Array.from(merged).sort(compareGrades);
      for (const url of materialsLinks) {
        if (!existing.materialsLinks.includes(url)) existing.materialsLinks.push(url);
      }
      for (const url of howToPlayLinks) {
        if (!existing.howToPlayLinks.includes(url)) existing.howToPlayLinks.push(url);
      }
      if (concept && !existing.learningOutcome.split(' · ').includes(concept)) {
        existing.learningOutcome = [existing.learningOutcome, concept].filter(Boolean).join(' · ');
      }
      if (conceptHi && !existing.learningOutcomeHi.split(' · ').includes(conceptHi)) {
        existing.learningOutcomeHi = [existing.learningOutcomeHi, conceptHi]
          .filter(Boolean)
          .join(' · ');
      }
      return;
    }

    const addedOn = get('addedOn');
    byId.set(id, {
      id,
      name: get('title'),
      nameHi: get('titleHi'),
      grades,
      topic: get('domain'),
      learningOutcome: concept,
      learningOutcomeHi: conceptHi,
      instructions: get('howToPlay'),
      materials: get('materials'),
      additionalNotes: get('notes'),
      materialsLinks,
      howToPlayLinks,
      instagramUrl,
      youtubeUrl,
      thumbnailUrl: '',
      sourcePage: null,
      importFlags: [],
      createdBy: null,
      createdAt: addedOn,
      updatedAt: addedOn,
      rowIndex,
    });
    order.push(id);
  });

  return order.map((id) => byId.get(id)!);
}

async function fetchSheetCsv(): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    // Cache-buster so browsers and intermediaries don't serve a stale copy.
    const sep = CSV_URL.includes('?') ? '&' : '?';
    const res = await fetch(`${CSV_URL}${sep}t=${Date.now()}`, { signal: controller.signal });
    if (!res.ok) throw new Error(`Sheet returned ${res.status}`);
    return await res.text();
  } finally {
    clearTimeout(timer);
  }
}

/** Loads all live games: from the published sheet, else the bundled snapshot. */
export async function loadGames(): Promise<{ games: Game[]; source: 'sheet' | 'snapshot' }> {
  if (CSV_URL) {
    try {
      const games = rowsToGames(parseCsv(await fetchSheetCsv()));
      // An empty result usually means a broken edit (e.g. renamed headers);
      // keep showing the last good snapshot rather than a blank library.
      if (games.length > 0) return { games, source: 'sheet' };
      console.warn('[library] Sheet returned no live games; using bundled snapshot.');
    } catch (err) {
      console.warn('[library] Could not load sheet; using bundled snapshot.', err);
    }
  }
  return { games: rowsToGames(parseCsv(bundledCsv)), source: 'snapshot' };
}

export interface GameQuery {
  search?: string;
  grade?: string;
  topic?: string;
  learningOutcome?: string;
}

/** In-browser equivalent of the old GET /api/games filters. */
export function filterGames(games: Game[], q: GameQuery): Game[] {
  const search = (q.search || '').trim().toLowerCase();
  return games.filter((g) => {
    if (q.grade) {
      if (q.grade === '__unassigned__' ? g.grades.length > 0 : !g.grades.includes(q.grade)) return false;
    }
    if (q.topic && g.topic !== q.topic) return false;
    if (q.learningOutcome && g.learningOutcome !== q.learningOutcome) return false;
    if (search) {
      const haystack = [
        g.name,
        g.nameHi,
        g.learningOutcome,
        g.learningOutcomeHi,
        g.topic,
        g.grades.join(' '),
        g.materials,
        g.additionalNotes,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(search)) return false;
    }
    return true;
  });
}

/** In-browser equivalent of the old GET /api/games/filters. */
export function buildFilterOptions(games: Game[]): FilterOptions {
  const grades = new Set<string>();
  const topics = new Set<string>();
  const outcomes = new Set<string>();
  let hasUnassignedGrade = false;
  for (const g of games) {
    if (g.grades.length > 0) g.grades.forEach((grade) => grades.add(grade));
    else hasUnassignedGrade = true;
    if (g.topic) topics.add(g.topic);
    if (g.learningOutcome) outcomes.add(g.learningOutcome);
  }
  const byNatural = (a: string, b: string) => a.localeCompare(b, undefined, { numeric: true });
  return {
    grades: Array.from(grades).sort(compareGrades),
    hasUnassignedGrade,
    topics: Array.from(topics).sort(byNatural),
    learningOutcomes: Array.from(outcomes).sort(byNatural),
    totalGames: games.length,
  };
}

/** Most recently added games first (by "Added on", then by later sheet rows). */
export function recentGames(games: Game[], count: number): Game[] {
  return [...games]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt) || b.rowIndex - a.rowIndex)
    .slice(0, count);
}

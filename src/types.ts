export interface User {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  authProvider: string;
  createdAt?: string;
}

export interface Game {
  id: string;
  name: string;
  /** Hindi title from the sheet; blank means show English in Hindi mode. */
  nameHi: string;
  /**
   * Every grade the game suits, in STANDARD_GRADES order (e.g. ['Grade 1', 'Grade 2']).
   * Empty means the grade is not assigned yet.
   */
  grades: string[];
  topic: string;
  learningOutcome: string;
  learningOutcomeHi: string;
  instructions: string;
  materials: string;
  additionalNotes: string;
  /** Links (e.g. Google Drive PDFs) from the "Materials link" column. */
  materialsLinks: string[];
  /** Links (PDF, video, worksheet…) from the "How to play link" column. */
  howToPlayLinks: string[];
  instagramUrl: string;
  youtubeUrl: string;
  thumbnailUrl: string;
  sourcePage: number | null;
  importFlags: string[];
  createdBy: string | null;
  createdAt: string;
  updatedAt: string;
  /** Position in the Library tab, used to order "recently added". */
  rowIndex: number;
}

export interface FilterOptions {
  grades: string[];
  hasUnassignedGrade: boolean;
  topics: string[];
  learningOutcomes: string[];
  totalGames: number;
}

export interface AuthStatus {
  hasAdmin: boolean;
  googleConfigured: boolean;
  passcodeConfigured: boolean;
  user: User | null;
}

export interface BrandLogos {
  momsForMathLogo: string;
  aavishkaarLogo: string;
  /** White version for dark backgrounds (footer). */
  aavishkaarLogoWhite?: string;
  momsForMathLogoWhite?: string;
}

export interface ImportReportData {
  summary: {
    totalSourceRows: number;
    totalImportedEntries: number;
    videoBackedGames: number;
    youtubeVideos: number;
    instagramReelsOrPosts: number;
    unlinkedConceptRows: number;
    duplicateLinkReferencesMerged: number;
    flaggedIssues: {
      category: string;
      count: number;
      description: string;
    }[];
    misplacedRowNote: string;
  };
  importedAt: string | null;
  liveStats: {
    totalGames: number;
    missingName: number;
    missingGrade: number;
    missingVideo: number;
    missingInstructions: number;
    missingMaterials: number;
  };
}

export const STANDARD_GRADES = [
  'Pre-Primary',
  'Grade 1',
  'Grade 2',
  'Grade 3',
  'Grade 4',
  'Grade 5',
  'Grade 6',
  'Grade 7',
  'Grade 8',
];

/** Sort order for grades: STANDARD_GRADES first, anything else after, A–Z. */
export function compareGrades(a: string, b: string): number {
  const ia = STANDARD_GRADES.indexOf(a);
  const ib = STANDARD_GRADES.indexOf(b);
  if (ia >= 0 && ib >= 0) return ia - ib;
  if (ia >= 0) return -1;
  if (ib >= 0) return 1;
  return a.localeCompare(b, undefined, { numeric: true });
}

/**
 * Reads a Grade cell into a list of grades. The cell can hold one grade or
 * several, as produced by the sheet's multi-select dropdown or typed by hand:
 *   "Grade 2"                     → Grade 2
 *   "Grade 1, Grade 2, Grade 3"   → Grade 1, Grade 2, Grade 3
 *   "Grade 1-5", "1–5", "1 to 5"  → Grade 1 … Grade 5
 *   "1, 3"                        → Grade 1, Grade 3
 *   "Pre-Primary, Grade 1"        → Pre-Primary, Grade 1
 * Values it doesn't recognise are kept as written so nothing silently vanishes.
 */
export function parseGrades(cell: string): string[] {
  const out = new Set<string>();
  for (const rawPart of cell.split(/[,;/\n|]+/)) {
    const part = rawPart.trim().replace(/\s+/g, ' ');
    if (!part) continue;
    if (/^pre[\s-]?primary$/i.test(part)) {
      out.add('Pre-Primary');
      continue;
    }
    const range = /^(?:grades?\s*)?(\d{1,2})\s*(?:-|–|—|to)\s*(?:grades?\s*)?(\d{1,2})$/i.exec(part);
    if (range) {
      let from = Number(range[1]);
      let to = Number(range[2]);
      if (from > to) [from, to] = [to, from];
      for (let n = from; n <= to; n++) out.add(`Grade ${n}`);
      continue;
    }
    const single = /^(?:grades?|class)?\s*(\d{1,2})$/i.exec(part);
    if (single) {
      out.add(`Grade ${Number(single[1])}`);
      continue;
    }
    out.add(part);
  }
  return Array.from(out).sort(compareGrades);
}

export function extractYouTubeId(url: string): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.toLowerCase();
    if (host === 'youtu.be' || host.endsWith('.youtu.be')) {
      const id = parsed.pathname.replace(/^\/+/, '').split('/')[0];
      return id || null;
    }
    if (host.includes('youtube.com')) {
      const v = parsed.searchParams.get('v');
      if (v) return v;
      const parts = parsed.pathname.split('/').filter(Boolean);
      if (parts[0] === 'shorts' || parts[0] === 'embed' || parts[0] === 'live') {
        return parts[1] || null;
      }
    }
  } catch {
    return null;
  }
  return null;
}

/**
 * Instagram embed URL for a post or reel link (instagram.com/p/<code>/ or
 * /reel/<code>/), or null if the link isn't one Instagram can embed.
 */
export function instagramEmbedUrl(url: string): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    if (!parsed.hostname.toLowerCase().endsWith('instagram.com')) return null;
    const parts = parsed.pathname.split('/').filter(Boolean);
    const kind = parts[0] === 'reels' ? 'reel' : parts[0];
    const code = parts[1];
    if (!code || !['p', 'reel', 'tv'].includes(kind)) return null;
    return `https://www.instagram.com/${kind}/${encodeURIComponent(code)}/embed/`;
  } catch {
    return null;
  }
}

export function getPrimaryTitle(game: Game): { title: string; isPendingName: boolean } {
  if (game.name && game.name.trim()) {
    return { title: game.name.trim(), isPendingName: false };
  }
  const firstOutcome = game.learningOutcome.split('·')[0].trim();
  return { title: firstOutcome || 'Untitled Activity', isPendingName: true };
}

export function getPlatformSummary(game: Game): string {
  const platforms: string[] = [];
  if (game.youtubeUrl) platforms.push('YouTube');
  if (game.instagramUrl) platforms.push('Instagram');
  return platforms.length > 0 ? platforms.join(' & ') : 'Video pending';
}

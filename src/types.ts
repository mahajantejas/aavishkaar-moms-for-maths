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
  grade: string;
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

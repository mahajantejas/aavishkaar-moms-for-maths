import type {
  AuthStatus,
  BrandLogos,
  FilterOptions,
  Game,
  ImportReportData,
  User,
} from './types';

let memoryToken: string | null = null;

export function setMemoryAuthToken(token: string | null): void {
  memoryToken = token;
}

async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers || {});
  headers.set('X-Requested-With', 'XMLHttpRequest');
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (memoryToken) {
    headers.set('Authorization', `Bearer ${memoryToken}`);
  }

  const response = await fetch(path, {
    ...init,
    headers,
    credentials: 'include',
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data?.error || `Request failed (${response.status})`);
  }
  return data as T;
}

export const api = {
  getBrand(): Promise<BrandLogos> {
    return apiFetch('/api/brand');
  },

  getAuthStatus(): Promise<AuthStatus> {
    return apiFetch('/api/auth/status');
  },

  register(payload: {
    name: string;
    email: string;
    password: string;
    claimAdmin?: boolean;
    adminPasscode?: string;
  }): Promise<{ token: string; user: User }> {
    return apiFetch('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  login(payload: { email: string; password: string }): Promise<{ token: string; user: User }> {
    return apiFetch('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  logout(): Promise<{ ok: boolean }> {
    return apiFetch('/api/auth/logout', { method: 'POST' });
  },

  getGoogleAuthUrl(): Promise<{ url: string }> {
    return apiFetch('/api/auth/google/url');
  },

  getGames(params?: {
    search?: string;
    grade?: string;
    topic?: string;
    learningOutcome?: string;
  }): Promise<{ games: Game[] }> {
    const query = new URLSearchParams();
    if (params?.search) query.set('search', params.search);
    if (params?.grade) query.set('grade', params.grade);
    if (params?.topic) query.set('topic', params.topic);
    if (params?.learningOutcome) query.set('learningOutcome', params.learningOutcome);
    const qs = query.toString();
    return apiFetch(`/api/games${qs ? `?${qs}` : ''}`);
  },

  getFilterOptions(): Promise<FilterOptions> {
    return apiFetch('/api/games/filters');
  },

  getGameById(id: string): Promise<{ game: Game }> {
    return apiFetch(`/api/games/${encodeURIComponent(id)}`);
  },

  createGame(payload: {
    name: string;
    grade: string;
    topic: string;
    learningOutcome: string;
    instructions: string;
    materials: string;
    additionalNotes: string;
    instagramUrl: string;
    youtubeUrl: string;
    thumbnailUrl: string;
  }): Promise<{ game: Game }> {
    return apiFetch('/api/games', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  updateGame(
    id: string,
    payload: {
      name: string;
      grade: string;
      topic: string;
      learningOutcome: string;
      instructions: string;
      materials: string;
      additionalNotes: string;
      instagramUrl: string;
      youtubeUrl: string;
      thumbnailUrl: string;
    }
  ): Promise<{ game: Game }> {
    return apiFetch(`/api/games/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  deleteGame(id: string): Promise<{ ok: boolean }> {
    return apiFetch(`/api/games/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },

  uploadImage(dataUrl: string): Promise<{ url: string }> {
    return apiFetch('/api/upload', {
      method: 'POST',
      body: JSON.stringify({ dataUrl }),
    });
  },

  getImportReport(): Promise<ImportReportData> {
    return apiFetch('/api/admin/import-report');
  },

  getAdminUsers(): Promise<{ users: User[] }> {
    return apiFetch('/api/admin/users');
  },

  updateUserRole(userId: string, role: 'user' | 'admin'): Promise<{ ok: boolean }> {
    return apiFetch(`/api/admin/users/${encodeURIComponent(userId)}/role`, {
      method: 'PATCH',
      body: JSON.stringify({ role }),
    });
  },

  updateBrandLogo(
    slot: 'moms_for_math_logo' | 'aavishkaar_logo',
    url: string
  ): Promise<{ ok: boolean; slot: string; url: string }> {
    return apiFetch('/api/admin/brand-logo', {
      method: 'PUT',
      body: JSON.stringify({ slot, url }),
    });
  },
};

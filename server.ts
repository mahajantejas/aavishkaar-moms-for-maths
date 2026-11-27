import 'dotenv/config';
import crypto from 'crypto';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import {
  clearSessionCookie,
  extractTokenFromRequest,
  hasAnyAdmin,
  hashPassword,
  requireAdmin,
  requireAuth,
  setSessionCookie,
  signSessionToken,
  verifyPassword,
  verifySessionToken,
  type AuthenticatedRequest,
} from './server/auth.ts';
import { COMPENDIUM_IMPORT_SUMMARY } from './server/compendiumData.ts';
import { db, seedCompendiumIfEmpty, UPLOADS_DIR, type DbGame, type DbUser } from './server/db.ts';

seedCompendiumIfEmpty();

const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '5mb' }));

// --- Helpers & Validation ---
function normalizeString(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function validateExternalVideoUrl(
  rawUrl: unknown,
  allowedHosts: string[],
  label: string
): { valid: boolean; value: string; error?: string } {
  if (typeof rawUrl !== 'string' || !rawUrl.trim()) {
    return { valid: true, value: '' };
  }
  const trimmed = rawUrl.trim().slice(0, 500);
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return { valid: false, value: '', error: `${label} must use https:// or http://` };
    }
    const hostname = parsed.hostname.toLowerCase();
    const matchesHost = allowedHosts.some(
      (allowed) => hostname === allowed || hostname.endsWith(`.${allowed}`)
    );
    if (!matchesHost) {
      return {
        valid: false,
        value: '',
        error: `${label} must be a valid ${allowedHosts.join(' or ')} link.`,
      };
    }
    return { valid: true, value: parsed.toString() };
  } catch {
    return { valid: false, value: '', error: `${label} is not a valid URL.` };
  }
}

function validateThumbnailUrl(rawUrl: unknown): { valid: boolean; value: string; error?: string } {
  if (typeof rawUrl !== 'string' || !rawUrl.trim()) {
    return { valid: true, value: '' };
  }
  const trimmed = rawUrl.trim().slice(0, 500);
  if (trimmed.startsWith('/api/uploads/')) {
    const filePart = trimmed.slice('/api/uploads/'.length);
    if (/^[a-zA-Z0-9._-]+$/.test(filePart)) {
      return { valid: true, value: trimmed };
    }
    return { valid: false, value: '', error: 'Invalid uploaded thumbnail path.' };
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return { valid: false, value: '', error: 'Thumbnail URL must use https:// or http://' };
    }
    return { valid: true, value: parsed.toString() };
  } catch {
    return { valid: false, value: '', error: 'Thumbnail URL is invalid.' };
  }
}

function serializeGame(row: DbGame) {
  let flags: string[] = [];
  try {
    flags = JSON.parse(row.import_flags);
  } catch {
    flags = [];
  }
  return {
    id: row.id,
    name: row.name,
    grade: row.grade,
    topic: row.topic,
    learningOutcome: row.learning_outcome,
    instructions: row.instructions,
    materials: row.materials,
    additionalNotes: row.additional_notes,
    instagramUrl: row.instagram_url,
    youtubeUrl: row.youtube_url,
    thumbnailUrl: row.thumbnail_url,
    sourcePage: row.source_page,
    importFlags: flags,
    createdBy: row.created_by,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 254;
}

function isAdminAllowlistedEmail(email: string): boolean {
  const raw = process.env.ADMIN_EMAILS || '';
  if (!raw.trim()) return false;
  const list = raw
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return list.includes(email.toLowerCase());
}

// --- Public Brand Assets & Auth Status ---
app.get('/api/brand', (_req, res) => {
  const rows = db.prepare('SELECT key, value FROM brand_settings').all() as {
    key: string;
    value: string;
  }[];
  const map: Record<string, string> = {};
  for (const r of rows) map[r.key] = r.value;
  res.json({
    momsForMathLogo: map.moms_for_math_logo || '',
    aavishkaarLogo: map.aavishkaar_logo || '',
  });
});

app.get('/api/auth/status', (req, res) => {
  const hasAdmin = hasAnyAdmin();
  const googleConfigured = Boolean(
    process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
  );
  const passcodeConfigured = Boolean(process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim());

  const { token } = extractTokenFromRequest(req);
  let currentUser = null;
  if (token) {
    const payload = verifySessionToken(token);
    if (payload) {
      const user = db
        .prepare('SELECT id, name, email, role, auth_provider FROM users WHERE id = ?')
        .get(payload.uid) as Pick<DbUser, 'id' | 'name' | 'email' | 'role' | 'auth_provider'> | undefined;
      if (user) {
        currentUser = {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          authProvider: user.auth_provider,
        };
      }
    }
  }

  res.json({
    hasAdmin,
    googleConfigured,
    passcodeConfigured,
    user: currentUser,
  });
});

// --- Email & Password Auth ---
app.post('/api/auth/register', (req, res) => {
  const name = normalizeString(req.body?.name, 100);
  const email = normalizeString(req.body?.email, 254).toLowerCase();
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  const claimAdmin = req.body?.claimAdmin === true;
  const adminPasscode = typeof req.body?.adminPasscode === 'string' ? req.body.adminPasscode : '';

  if (!name || name.length < 2) {
    res.status(400).json({ error: 'Please enter your full name (at least 2 characters).' });
    return;
  }
  if (!isValidEmail(email)) {
    res.status(400).json({ error: 'Please enter a valid email address.' });
    return;
  }
  if (password.length < 8 || password.length > 128) {
    res.status(400).json({ error: 'Password must be between 8 and 128 characters.' });
    return;
  }

  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (existing) {
    res.status(409).json({ error: 'An account with this email already exists. Please log in.' });
    return;
  }

  let assignedRole: 'user' | 'admin' = 'user';
  const configuredPasscode = (process.env.ADMIN_PASSCODE || '').trim();

  if (claimAdmin) {
    if (configuredPasscode) {
      const a = Buffer.from(adminPasscode, 'utf8');
      const b = Buffer.from(configuredPasscode, 'utf8');
      if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
        res.status(403).json({ error: 'Invalid team admin passcode.' });
        return;
      }
      assignedRole = 'admin';
    } else if (!hasAnyAdmin()) {
      assignedRole = 'admin';
    } else {
      res.status(403).json({
        error: 'An admin account has already been claimed. Ask an existing admin to grant access.',
      });
      return;
    }
  } else if (isAdminAllowlistedEmail(email)) {
    assignedRole = 'admin';
  }

  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  const passwordHash = hashPassword(password);

  db.prepare(`
    INSERT INTO users (id, name, email, password_hash, auth_provider, role, created_at)
    VALUES (?, ?, ?, ?, 'email', ?, ?)
  `).run(id, name, email, passwordHash, assignedRole, now);

  const token = signSessionToken(id);
  setSessionCookie(req, res, token);

  res.status(201).json({
    token,
    user: { id, name, email, role: assignedRole, authProvider: 'email' },
  });
});

app.post('/api/auth/login', (req, res) => {
  const email = normalizeString(req.body?.email, 254).toLowerCase();
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!isValidEmail(email) || !password) {
    res.status(400).json({ error: 'Please provide both email and password.' });
    return;
  }

  const user = db
    .prepare('SELECT id, name, email, password_hash, auth_provider, role FROM users WHERE email = ?')
    .get(email) as DbUser | undefined;

  if (!user || !user.password_hash || !verifyPassword(password, user.password_hash)) {
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }

  const token = signSessionToken(user.id);
  setSessionCookie(req, res, token);

  res.json({
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      authProvider: user.auth_provider,
    },
  });
});

app.post('/api/auth/logout', (req, res) => {
  clearSessionCookie(req, res);
  res.json({ ok: true });
});

app.get('/api/auth/me', requireAuth, (req: AuthenticatedRequest, res) => {
  res.json({ user: req.user });
});

// --- Google OAuth 2.0 (when GOOGLE_CLIENT_ID & GOOGLE_CLIENT_SECRET are configured) ---
const oauthStates = new Map<string, { exp: number; origin: string }>();

function getAppOrigin(req: express.Request): string {
  if (process.env.APP_URL && process.env.APP_URL !== 'MY_APP_URL') {
    return process.env.APP_URL.replace(/\/+$/, '');
  }
  const proto = (req.headers['x-forwarded-proto'] as string)?.split(',')[0].trim() || req.protocol;
  const host = (req.headers['x-forwarded-host'] as string)?.split(',')[0].trim() || req.get('host');
  return `${proto}://${host}`;
}

app.get('/api/auth/google/url', (req, res) => {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    res.status(503).json({
      error:
        'Google Sign-In is not configured on this server yet. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in environment secrets, or use email and password.',
    });
    return;
  }
  const state = crypto.randomBytes(24).toString('hex');
  const origin = getAppOrigin(req);
  oauthStates.set(state, { exp: Date.now() + 10 * 60 * 1000, origin });

  const redirectUri = `${origin}/api/auth/google/callback`;
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: 'openid email profile',
    state,
    prompt: 'select_account',
  });
  res.json({ url: `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}` });
});

app.get('/api/auth/google/callback', async (req, res) => {
  const code = typeof req.query.code === 'string' ? req.query.code : '';
  const state = typeof req.query.state === 'string' ? req.query.state : '';
  const stored = oauthStates.get(state);
  oauthStates.delete(state);

  if (!code || !stored || Date.now() > stored.exp) {
    res.status(400).send('Invalid or expired OAuth state. Please close this window and try again.');
    return;
  }

  const clientId = process.env.GOOGLE_CLIENT_ID || '';
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET || '';
  const redirectUri = `${stored.origin}/api/auth/google/callback`;

  try {
    const tokenResp = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code',
      }),
    });

    if (!tokenResp.ok) {
      res.status(400).send('Failed to verify Google authorization code.');
      return;
    }

    const tokenData = (await tokenResp.json()) as { access_token?: string };
    if (!tokenData.access_token) {
      res.status(400).send('Missing Google access token.');
      return;
    }

    const userResp = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });
    if (!userResp.ok) {
      res.status(400).send('Failed to load Google profile.');
      return;
    }

    const profile = (await userResp.json()) as {
      sub?: string;
      email?: string;
      email_verified?: boolean;
      name?: string;
    };

    if (!profile.sub || !profile.email || !profile.email_verified) {
      res.status(400).send('Verified Google email is required.');
      return;
    }

    const normalizedEmail = profile.email.toLowerCase();
    let user = db
      .prepare('SELECT id, name, email, role, auth_provider FROM users WHERE google_sub = ? OR email = ?')
      .get(profile.sub, normalizedEmail) as DbUser | undefined;

    if (!user) {
      const id = crypto.randomUUID();
      const role: 'user' | 'admin' =
        isAdminAllowlistedEmail(normalizedEmail) || !hasAnyAdmin() ? 'admin' : 'user';
      const now = new Date().toISOString();
      db.prepare(`
        INSERT INTO users (id, name, email, auth_provider, google_sub, role, created_at)
        VALUES (?, ?, ?, 'google', ?, ?, ?)
      `).run(id, profile.name || normalizedEmail.split('@')[0], normalizedEmail, profile.sub, role, now);
      user = db
        .prepare('SELECT id, name, email, role, auth_provider FROM users WHERE id = ?')
        .get(id) as DbUser;
    } else if (!user.google_sub) {
      db.prepare('UPDATE users SET google_sub = ? WHERE id = ?').run(profile.sub, user.id);
    }

    const sessionToken = signSessionToken(user.id);
    setSessionCookie(req, res, sessionToken);

    const payloadJson = JSON.stringify({
      type: 'GOOGLE_AUTH_SUCCESS',
      token: sessionToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        authProvider: user.auth_provider,
      },
    });

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(`<!doctype html><html><body><script>
      if (window.opener) {
        window.opener.postMessage(${payloadJson}, ${JSON.stringify(stored.origin)});
        window.close();
      } else {
        window.location.href = '/';
      }
    </script><p>Signed in! You may close this window.</p></body></html>`);
  } catch {
    res.status(500).send('Google authentication failed.');
  }
});

// --- Games Library Routes ---
app.get('/api/games', (req, res) => {
  const search = typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : '';
  const grade = typeof req.query.grade === 'string' ? req.query.grade.trim() : '';
  const topic = typeof req.query.topic === 'string' ? req.query.topic.trim() : '';
  const learningOutcome =
    typeof req.query.learningOutcome === 'string' ? req.query.learningOutcome.trim() : '';

  const conditions: string[] = [];
  const params: unknown[] = [];

  if (grade) {
    if (grade === '__unassigned__') {
      conditions.push("grade = ''");
    } else {
      conditions.push('grade = ?');
      params.push(grade);
    }
  }

  if (topic) {
    conditions.push('topic = ?');
    params.push(topic);
  }

  if (learningOutcome) {
    conditions.push('learning_outcome = ?');
    params.push(learningOutcome);
  }

  if (search) {
    const like = `%${search}%`;
    conditions.push(
      '(LOWER(name) LIKE ? OR LOWER(learning_outcome) LIKE ? OR LOWER(topic) LIKE ? OR LOWER(grade) LIKE ? OR LOWER(materials) LIKE ? OR LOWER(additional_notes) LIKE ?)'
    );
    params.push(like, like, like, like, like, like);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const rows = db
    .prepare(`SELECT * FROM games ${whereClause} ORDER BY updated_at DESC, created_at DESC`)
    .all(...params) as DbGame[];

  res.json({ games: rows.map(serializeGame) });
});

app.get('/api/games/filters', (_req, res) => {
  const allRows = db
    .prepare('SELECT grade, topic, learning_outcome FROM games')
    .all() as Pick<DbGame, 'grade' | 'topic' | 'learning_outcome'>[];

  const gradesSet = new Set<string>();
  const topicsSet = new Set<string>();
  const outcomesSet = new Set<string>();
  let hasUnassignedGrade = false;

  for (const r of allRows) {
    if (r.grade && r.grade.trim()) {
      gradesSet.add(r.grade.trim());
    } else {
      hasUnassignedGrade = true;
    }
    if (r.topic && r.topic.trim()) topicsSet.add(r.topic.trim());
    if (r.learning_outcome && r.learning_outcome.trim()) {
      outcomesSet.add(r.learning_outcome.trim());
    }
  }

  res.json({
    grades: Array.from(gradesSet).sort(),
    hasUnassignedGrade,
    topics: Array.from(topicsSet).sort(),
    learningOutcomes: Array.from(outcomesSet).sort(),
    totalGames: allRows.length,
  });
});

app.get('/api/games/:id', (req, res) => {
  const id = normalizeString(req.params.id, 128);
  const row = db.prepare('SELECT * FROM games WHERE id = ?').get(id) as DbGame | undefined;
  if (!row) {
    res.status(404).json({ error: 'Game not found.' });
    return;
  }
  res.json({ game: serializeGame(row) });
});

// --- Uploaded Media Serving (Path-Confined) ---
app.get('/api/uploads/:filename', (req, res) => {
  const rawName = typeof req.params.filename === 'string' ? req.params.filename : '';
  if (!/^[a-zA-Z0-9._-]+$/.test(rawName)) {
    res.status(400).json({ error: 'Invalid filename.' });
    return;
  }
  const resolved = path.resolve(UPLOADS_DIR, rawName);
  if (!resolved.startsWith(UPLOADS_DIR + path.sep)) {
    res.status(403).json({ error: 'Access denied.' });
    return;
  }
  if (!fs.existsSync(resolved)) {
    res.status(404).json({ error: 'File not found.' });
    return;
  }
  res.sendFile(resolved);
});

// --- Library Management Routes ---
app.post('/api/games', (req, res) => {
  const name = normalizeString(req.body?.name, 200);
  const grade = normalizeString(req.body?.grade, 60);
  const topic = normalizeString(req.body?.topic, 100);
  const learningOutcome = normalizeString(req.body?.learningOutcome, 1000);
  const instructions = normalizeString(req.body?.instructions, 5000);
  const materials = normalizeString(req.body?.materials, 2000);
  const additionalNotes = normalizeString(req.body?.additionalNotes, 2000);

  if (!learningOutcome) {
    res.status(400).json({ error: 'Learning Outcome is required.' });
    return;
  }
  if (!topic) {
    res.status(400).json({ error: 'Mathematics Topic is required.' });
    return;
  }

  const igCheck = validateExternalVideoUrl(
    req.body?.instagramUrl,
    ['instagram.com', 'instagr.am'],
    'Instagram link'
  );
  if (!igCheck.valid) {
    res.status(400).json({ error: igCheck.error });
    return;
  }

  const ytCheck = validateExternalVideoUrl(
    req.body?.youtubeUrl,
    ['youtube.com', 'youtu.be'],
    'YouTube link'
  );
  if (!ytCheck.valid) {
    res.status(400).json({ error: ytCheck.error });
    return;
  }

  const thumbCheck = validateThumbnailUrl(req.body?.thumbnailUrl);
  if (!thumbCheck.valid) {
    res.status(400).json({ error: thumbCheck.error });
    return;
  }

  const flags: string[] = [];
  if (!name) flags.push('missing_name');
  if (!grade) flags.push('missing_grade');
  if (!igCheck.value && !ytCheck.value) flags.push('missing_video');

  const id = `game-${crypto.randomUUID().slice(0, 12)}`;
  const now = new Date().toISOString();

  db.prepare(`
    INSERT INTO games (
      id, name, grade, topic, learning_outcome, instructions, materials,
      additional_notes, instagram_url, youtube_url, thumbnail_url,
      source_page, import_flags, created_by, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, ?, ?, ?, ?)
  `).run(
    id,
    name,
    grade,
    topic,
    learningOutcome,
    instructions,
    materials,
    additionalNotes,
    igCheck.value,
    ytCheck.value,
    thumbCheck.value,
    JSON.stringify(flags),
    'team-editor',
    now,
    now
  );

  const created = db.prepare('SELECT * FROM games WHERE id = ?').get(id) as DbGame;
  res.status(201).json({ game: serializeGame(created) });
});

app.put('/api/games/:id', (req, res) => {
  const id = normalizeString(req.params.id, 128);
  const existing = db.prepare('SELECT * FROM games WHERE id = ?').get(id) as DbGame | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Game not found.' });
    return;
  }

  const name = normalizeString(req.body?.name, 200);
  const grade = normalizeString(req.body?.grade, 60);
  const topic = normalizeString(req.body?.topic, 100);
  const learningOutcome = normalizeString(req.body?.learningOutcome, 1000);
  const instructions = normalizeString(req.body?.instructions, 5000);
  const materials = normalizeString(req.body?.materials, 2000);
  const additionalNotes = normalizeString(req.body?.additionalNotes, 2000);

  if (!learningOutcome) {
    res.status(400).json({ error: 'Learning Outcome is required.' });
    return;
  }
  if (!topic) {
    res.status(400).json({ error: 'Mathematics Topic is required.' });
    return;
  }

  const igCheck = validateExternalVideoUrl(
    req.body?.instagramUrl,
    ['instagram.com', 'instagr.am'],
    'Instagram link'
  );
  if (!igCheck.valid) {
    res.status(400).json({ error: igCheck.error });
    return;
  }

  const ytCheck = validateExternalVideoUrl(
    req.body?.youtubeUrl,
    ['youtube.com', 'youtu.be'],
    'YouTube link'
  );
  if (!ytCheck.valid) {
    res.status(400).json({ error: ytCheck.error });
    return;
  }

  const thumbCheck = validateThumbnailUrl(req.body?.thumbnailUrl);
  if (!thumbCheck.valid) {
    res.status(400).json({ error: thumbCheck.error });
    return;
  }

  let prevFlags: string[] = [];
  try {
    prevFlags = JSON.parse(existing.import_flags);
  } catch {
    prevFlags = [];
  }

  const nextFlags = prevFlags.filter(
    (f) => f !== 'missing_name' && f !== 'missing_grade' && f !== 'missing_video'
  );
  if (!name) nextFlags.push('missing_name');
  if (!grade) nextFlags.push('missing_grade');
  if (!igCheck.value && !ytCheck.value) nextFlags.push('missing_video');

  const now = new Date().toISOString();

  db.prepare(`
    UPDATE games SET
      name = ?,
      grade = ?,
      topic = ?,
      learning_outcome = ?,
      instructions = ?,
      materials = ?,
      additional_notes = ?,
      instagram_url = ?,
      youtube_url = ?,
      thumbnail_url = ?,
      import_flags = ?,
      updated_at = ?
    WHERE id = ?
  `).run(
    name,
    grade,
    topic,
    learningOutcome,
    instructions,
    materials,
    additionalNotes,
    igCheck.value,
    ytCheck.value,
    thumbCheck.value,
    JSON.stringify(nextFlags),
    now,
    id
  );

  const updated = db.prepare('SELECT * FROM games WHERE id = ?').get(id) as DbGame;
  res.json({ game: serializeGame(updated) });
});

app.delete('/api/games/:id', (req, res) => {
  const id = normalizeString(req.params.id, 128);
  const existing = db.prepare('SELECT id FROM games WHERE id = ?').get(id);
  if (!existing) {
    res.status(404).json({ error: 'Game not found.' });
    return;
  }
  db.prepare('DELETE FROM games WHERE id = ?').run(id);
  res.json({ ok: true });
});

// --- Image Upload (Magic-Byte Validated) ---
function detectImageExtension(buf: Buffer): string | null {
  if (buf.length < 12) return null;
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return 'png';
  }
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return 'jpg';
  }
  // WEBP: RIFF....WEBP
  if (
    buf.toString('ascii', 0, 4) === 'RIFF' &&
    buf.toString('ascii', 8, 12) === 'WEBP'
  ) {
    return 'webp';
  }
  return null;
}

app.post('/api/upload', (req, res) => {
  const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl : '';
  const match = /^data:image\/(png|jpeg|jpg|webp);base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
  if (!match) {
    res.status(400).json({ error: 'Please upload a valid PNG, JPEG, or WebP image.' });
    return;
  }
  const buffer = Buffer.from(match[2], 'base64');
  if (buffer.length > 3 * 1024 * 1024) {
    res.status(400).json({ error: 'Image must be 3 MB or smaller.' });
    return;
  }
  const ext = detectImageExtension(buffer);
  if (!ext) {
    res.status(400).json({ error: 'Unsupported or corrupted image format.' });
    return;
  }
  const filename = `${crypto.randomUUID()}.${ext}`;
  const targetPath = path.resolve(UPLOADS_DIR, filename);
  if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
    res.status(403).json({ error: 'Invalid storage path.' });
    return;
  }
  fs.writeFileSync(targetPath, buffer);
  res.status(201).json({ url: `/api/uploads/${filename}` });
});

// --- Audit Report & Brand Management ---
app.get('/api/admin/import-report', (_req, res) => {
  const row = db
    .prepare("SELECT summary_json, created_at FROM import_reports WHERE id = 'initial-pdf-compendium'")
    .get() as { summary_json: string; created_at: string } | undefined;

  const allGames = db.prepare('SELECT * FROM games').all() as DbGame[];
  const liveStats = {
    totalGames: allGames.length,
    missingName: allGames.filter((g) => !g.name.trim()).length,
    missingGrade: allGames.filter((g) => !g.grade.trim()).length,
    missingVideo: allGames.filter((g) => !g.youtube_url.trim() && !g.instagram_url.trim()).length,
    missingInstructions: allGames.filter((g) => !g.instructions.trim()).length,
    missingMaterials: allGames.filter((g) => !g.materials.trim()).length,
  };

  res.json({
    summary: row ? JSON.parse(row.summary_json) : COMPENDIUM_IMPORT_SUMMARY,
    importedAt: row?.created_at || null,
    liveStats,
  });
});

app.get('/api/admin/users', requireAdmin, (_req, res) => {
  const users = db
    .prepare('SELECT id, name, email, role, auth_provider, created_at FROM users ORDER BY created_at ASC')
    .all() as Pick<DbUser, 'id' | 'name' | 'email' | 'role' | 'auth_provider' | 'created_at'>[];
  res.json({
    users: users.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      authProvider: u.auth_provider,
      createdAt: u.created_at,
    })),
  });
});

app.patch('/api/admin/users/:id/role', requireAdmin, (req: AuthenticatedRequest, res) => {
  const targetId = normalizeString(req.params.id, 128);
  const nextRole = req.body?.role === 'admin' ? 'admin' : req.body?.role === 'user' ? 'user' : null;
  if (!nextRole) {
    res.status(400).json({ error: 'Role must be "user" or "admin".' });
    return;
  }

  const target = db.prepare('SELECT id, role FROM users WHERE id = ?').get(targetId) as
    | { id: string; role: 'user' | 'admin' }
    | undefined;
  if (!target) {
    res.status(404).json({ error: 'User not found.' });
    return;
  }

  if (target.role === 'admin' && nextRole === 'user') {
    const adminCount = db
      .prepare("SELECT COUNT(*) as cnt FROM users WHERE role = 'admin'")
      .get() as { cnt: number };
    if (adminCount.cnt <= 1) {
      res.status(400).json({ error: 'At least one admin must remain in the workspace.' });
      return;
    }
  }

  db.prepare('UPDATE users SET role = ? WHERE id = ?').run(nextRole, targetId);
  res.json({ ok: true, id: targetId, role: nextRole });
});

app.put('/api/admin/brand-logo', (req, res) => {
  const key =
    req.body?.slot === 'moms_for_math_logo' || req.body?.slot === 'aavishkaar_logo'
      ? req.body.slot
      : null;
  if (!key) {
    res.status(400).json({ error: 'Invalid logo slot.' });
    return;
  }
  const urlCheck = validateThumbnailUrl(req.body?.url);
  if (!urlCheck.valid) {
    res.status(400).json({ error: urlCheck.error });
    return;
  }
  const now = new Date().toISOString();
  db.prepare(`
    INSERT INTO brand_settings (key, value, updated_at)
    VALUES (?, ?, ?)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at
  `).run(key, urlCheck.value, now);

  res.json({ ok: true, slot: key, url: urlCheck.value });
});

// --- Server Startup (Vite Dev Middleware or Static Production Build) ---
async function startServer() {
  const PORT = 3000;
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Moms for Math – Games Library server listening on port ${PORT}`);
  });
}

startServer();

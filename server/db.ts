import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';
import { COMPENDIUM_IMPORT_SUMMARY, COMPENDIUM_SEED_GAMES } from './compendiumData.ts';

const DATA_DIR = path.resolve(process.cwd(), 'data');
export const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');
const DB_PATH = path.resolve(DATA_DIR, 'momsformath.db');

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

export const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT,
    auth_provider TEXT NOT NULL DEFAULT 'email',
    google_sub TEXT UNIQUE,
    role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS games (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL DEFAULT '',
    grade TEXT NOT NULL DEFAULT '',
    topic TEXT NOT NULL DEFAULT '',
    learning_outcome TEXT NOT NULL,
    instructions TEXT NOT NULL DEFAULT '',
    materials TEXT NOT NULL DEFAULT '',
    additional_notes TEXT NOT NULL DEFAULT '',
    instagram_url TEXT NOT NULL DEFAULT '',
    youtube_url TEXT NOT NULL DEFAULT '',
    thumbnail_url TEXT NOT NULL DEFAULT '',
    source_page INTEGER,
    import_flags TEXT NOT NULL DEFAULT '[]',
    created_by TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS brand_settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS import_reports (
    id TEXT PRIMARY KEY,
    summary_json TEXT NOT NULL,
    created_at TEXT NOT NULL
  );
`);

export interface DbUser {
  id: string;
  name: string;
  email: string;
  password_hash: string | null;
  auth_provider: string;
  google_sub: string | null;
  role: 'user' | 'admin';
  created_at: string;
}

export interface DbGame {
  id: string;
  name: string;
  grade: string;
  topic: string;
  learning_outcome: string;
  instructions: string;
  materials: string;
  additional_notes: string;
  instagram_url: string;
  youtube_url: string;
  thumbnail_url: string;
  source_page: number | null;
  import_flags: string;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export function seedCompendiumIfEmpty(): void {
  const countRow = db.prepare('SELECT COUNT(*) as cnt FROM games').get() as { cnt: number };
  const now = new Date().toISOString();

  if (countRow.cnt === 0) {
    const insertGame = db.prepare(`
      INSERT INTO games (
        id, name, grade, topic, learning_outcome, instructions, materials,
        additional_notes, instagram_url, youtube_url, thumbnail_url,
        source_page, import_flags, created_by, created_at, updated_at
      ) VALUES (
        @id, @name, @grade, @topic, @learningOutcome, @instructions, @materials,
        @additionalNotes, @instagramUrl, @youtubeUrl, @thumbnailUrl,
        @sourcePage, @importFlags, @createdBy, @createdAt, @updatedAt
      )
    `);

    const insertMany = db.transaction(() => {
      COMPENDIUM_SEED_GAMES.forEach((g, idx) => {
        const ts = new Date(Date.now() - (COMPENDIUM_SEED_GAMES.length - idx) * 60000).toISOString();
        insertGame.run({
          id: g.id,
          name: g.name,
          grade: g.grade,
          topic: g.topic,
          learningOutcome: g.learningOutcome,
          instructions: g.instructions,
          materials: g.materials,
          additionalNotes: g.additionalNotes,
          instagramUrl: g.instagramUrl,
          youtubeUrl: g.youtubeUrl,
          thumbnailUrl: g.thumbnailUrl,
          sourcePage: g.sourcePage,
          importFlags: JSON.stringify(g.importFlags),
          createdBy: 'compendium-import',
          createdAt: ts,
          updatedAt: ts,
        });
      });

      db.prepare(`
        INSERT OR REPLACE INTO import_reports (id, summary_json, created_at)
        VALUES ('initial-pdf-compendium', ?, ?)
      `).run(JSON.stringify(COMPENDIUM_IMPORT_SUMMARY), now);
    });

    insertMany();
    return;
  }

  // Sync crisp titles and grades onto existing compendium-imported rows that still had empty name/grade
  const updateSeeded = db.prepare(`
    UPDATE games
    SET name = CASE WHEN name = '' THEN ? ELSE name END,
        grade = CASE WHEN grade = '' THEN ? ELSE grade END,
        import_flags = ?
    WHERE id = ? AND created_by = 'compendium-import'
  `);

  const syncTx = db.transaction(() => {
    for (const g of COMPENDIUM_SEED_GAMES) {
      updateSeeded.run(g.name, g.grade, JSON.stringify(g.importFlags), g.id);
    }
    db.prepare(`
      INSERT OR REPLACE INTO import_reports (id, summary_json, created_at)
      VALUES ('initial-pdf-compendium', ?, ?)
    `).run(JSON.stringify(COMPENDIUM_IMPORT_SUMMARY), now);
  });

  syncTx();
}

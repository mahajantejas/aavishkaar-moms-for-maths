// Runs before `vite build`: refreshes src/data/library.csv from the published
// Library tab so each deploy bundles a recent fallback copy of the games.
// If the URL is unset or the fetch fails, the committed CSV is kept and the
// build carries on, so a Google outage never blocks a deploy.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const url = (process.env.VITE_LIBRARY_CSV_URL || '').trim();
const target = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'src', 'data', 'library.csv');

if (!url) {
  console.log('[snapshot] VITE_LIBRARY_CSV_URL not set; keeping committed library.csv');
  process.exit(0);
}

try {
  const res = await fetch(url, { signal: AbortSignal.timeout(15000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const text = await res.text();
  const header = text.split(/\r?\n/, 1)[0].toLowerCase();
  if (!header.includes('status') || !header.includes('grade')) {
    throw new Error('response does not look like the Library tab (missing Status/Grade headers)');
  }
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, text);
  console.log(`[snapshot] Saved ${text.split(/\r?\n/).length - 1} rows to src/data/library.csv`);
} catch (err) {
  console.warn(`[snapshot] Could not refresh (${err.message}); keeping committed library.csv`);
}

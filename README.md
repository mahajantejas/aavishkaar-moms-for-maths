# Moms for Math – Games Library

A static, searchable library of Aavishkaar's Moms for Math games. The games come
from the **Library** tab of the `[World]_Games Compendium` Google Sheet; there is
no server, database or login.

## How content gets onto the site

1. Add a row to the Library tab with `Status = Draft` and the required columns.
2. A reviewer checks the video plays and the grade/concept are right, then sets `Status = Live`.
3. The site shows it within about 5 minutes (Google's publish delay). No redeploy needed.

Only rows with `Status = Live` and a YouTube or Instagram link appear. Rows that
share the same video link are merged into one game card. Set `Status = Retired`
to take a game down (don't delete the row).

| Column | Required | Notes |
| --- | --- | --- |
| Status | Yes | Draft / Live / Retired |
| Grade | Yes | Grade 1–5 |
| Domain | Yes | Numeracy / Shapes (new values become filters automatically) |
| Concept (English) | Yes | The learning outcome |
| Game title (English) | Yes | 2–5 words, shown on the card |
| YouTube link / Instagram link | One of the two | youtu.be, youtube.com or instagram.com |
| Game title (Hindi), Concept (Hindi) | No | Blank shows English in Hindi mode |
| Materials, How to play, Notes | No | Shown on the game page |
| Added on, Added by | Yes | For the monthly review; not shown |

Column order doesn't matter; header names do.

## Run locally

```bash
bun install          # or npm install
cp .env.example .env.local   # optional: set VITE_LIBRARY_CSV_URL
bun run dev
```

Without `VITE_LIBRARY_CSV_URL` the app uses the bundled snapshot in
`src/data/library.csv`.

## Deploy (Cloudflare Pages)

- Build command: `npm run build`
- Output directory: `dist`
- Environment variable: `VITE_LIBRARY_CSV_URL` = the published CSV URL

`npm run build` first refreshes `src/data/library.csv` from the sheet (the
fallback used if Google is unreachable), then runs `vite build`.

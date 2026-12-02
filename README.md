# Moms for Math – Khel Pitara

A static, searchable library of Aavishkaar's Moms for Math games. The games come
from the **Library** tab of the `[World]_Games Compendium` Google Sheet; there is
no server, database or login.

## How content gets onto the site

1. Add a row to the Library tab with `Status = Draft` and the required columns.
2. A reviewer checks the video plays and the grade/concept are right, then sets `Status = Live`.
3. The site shows it within about 5 minutes (Google's publish delay). No redeploy needed.

Only rows with `Status = Live` and a YouTube or Instagram link appear. Rows that
share the same video link are merged into one game card, combining their grades
and concepts (so a video can also have one row per grade when the concept
differs by grade). Set `Status = Retired`
to take a game down (don't delete the row).

| Column | Required | Notes |
| --- | --- | --- |
| Status | Yes | Draft / Live / Retired |
| Grade | Yes | One or more grades the game suits. Use the multi-select dropdown (shows as `Grade 1, Grade 2, Grade 3`); typed ranges like `Grade 1-5` or `1, 3` also work. The card shows a short label such as "Grades 1–5", and the game appears under each grade's filter |
| Domain | Yes | Numeracy / Shapes (new values become filters automatically) |
| Concept (English) | Yes | The learning outcome |
| Game title (English) | Yes | 2–5 words, shown on the card |
| YouTube link / Instagram link | One of the two | youtu.be, youtube.com or instagram.com |
| Game title (Hindi), Concept (Hindi) | No | Blank shows English in Hindi mode |
| Materials, How to play, Notes | No | Shown on the game page. Keep to 3–4 short lines; links typed here are not clickable |
| Materials link | No | Any resource for the materials (PDF, printable cut-outs, worksheet…), e.g. a Google Drive file shared as "Anyone with the link". Shown as a button under Materials Required. Several links: one per line |
| How to play link | No | Any resource for playing the game (rules PDF, worksheet, extra video…). Shown as a button under Game Instructions. Several links: one per line |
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
- Environment variables:
  - `VITE_LIBRARY_CSV_URL` = the published CSV URL
  - `VITE_GA_MEASUREMENT_ID` = GA4 Measurement ID (optional, see below)

`npm run build` first refreshes `src/data/library.csv` from the sheet (the
fallback used if Google is unreachable), then runs `vite build`.

## Usage analytics

The site sends 5 anonymous events to Google Analytics 4 with Consent Mode set
to `denied` for all storage before the tag loads: GA4 sends cookieless pings
and sets no cookies, there is no login or personal data, so no cookie banner.
If `VITE_GA_MEASUREMENT_ID` is blank nothing is loaded. See `src/analytics.ts`.

| Event | Fires when | Parameters |
| --- | --- | --- |
| `page_view` | Site opens | automatic (referrer, device, country) + `lang` |
| `library_searched` | Search box settles for 800 ms | `query` (lower-cased, digit runs of 6+ removed, max 60 chars), `results_count` |
| `library_filtered` | Grade, domain or outcome filter changes | `grade`, `domain`, `outcome` |
| `game_opened` | A game card is opened | `game_id`, `grade` (`Grade 3`, or `Grades 1-5` for multi-grade games), `domain` |
| `video_opened` | Inline play, or YouTube/Instagram button | `game_id`, `platform`, `mode` (inline / external) |

One-time GA4 setup: register `query`, `results_count`, `grade`, `domain`,
`outcome`, `game_id`, `platform`, `mode` and `lang` as event-scoped custom
dimensions/metrics (Admin → Custom definitions), and mark `video_opened` as a
key event.

**Known limit:** GA4 makes consent-denied events fully reportable only after
behavioural modelling activates, which needs consenting users and volume. With
no banner, standard reports may stay thin. Verify events in DebugView /
Realtime, and use Cloudflare Web Analytics for visit counts.

Cloudflare Web Analytics (visit counts, no code) is a separate toggle:
Pages project → Metrics → Web Analytics → Enable.

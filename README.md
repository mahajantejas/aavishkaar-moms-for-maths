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
  - `VITE_POSTHOG_KEY` = PostHog project token, `phc_…` (optional, see below)
  - `VITE_POSTHOG_HOST` = `https://us.i.posthog.com`

`npm run build` first refreshes `src/data/library.csv` from the sheet (the
fallback used if Google is unreachable), then runs `vite build`.

## Usage analytics

Two layers, both cookieless, so there is no cookie banner:

- **Cloudflare Web Analytics** for visits, referrers and countries (no code).
- **PostHog** for what people do in the library: the events below, sent with
  `cookieless_mode: 'always'`. PostHog writes nothing to cookies or browser
  storage; unique daily visitors come from a hash computed on PostHog's servers.
  No login, no `identify()`, no autocapture, replay or surveys. If
  `VITE_POSTHOG_KEY` is blank nothing is loaded. See `src/analytics.ts`.

Every event is stored and reportable straight away, however low the traffic.

| Event | Fires when | Properties |
| --- | --- | --- |
| `$pageview` | Site opens | URL, referrer, device (added by PostHog) + `lang` |
| `library_searched` | Search box settles for 800 ms | `query` (lower-cased, digit runs of 6+ removed, max 60 chars), `results_count` |
| `library_filtered` | Grade, domain or outcome filter changes | `grade`, `domain`, `outcome` |
| `game_opened` | A game card is opened | `game_id`, `game_title`, `grade` (`Grade 3`, or `Grades 1-5` for multi-grade games), `domain` |
| `video_opened` | Inline play, or YouTube/Instagram button | `game_id`, `game_title`, `platform`, `mode` (inline / external) |
| `resource_opened` | A Materials or How to play link is opened | `game_id`, `game_title`, `section`, `resource_index`, `resource_host` |

One-time PostHog setup:

1. Settings → Project → Web analytics → turn on **Cookieless server hash mode**
   (PostHog drops cookieless events without it).
2. Settings → Project → General → IP data capture → discard client IP.
3. Settings → Project → Autocapture & heatmaps → turn off autocapture, heatmaps
   and dead clicks (the site sends named events only).

**Known limit:** without cookies the same person on another day or device counts
as a new visitor, so there is no reliable returning-visitor or retention number.
PostHog does no GeoIP lookup in cookieless mode; use Cloudflare for countries.

Cloudflare Web Analytics (visit counts, no code) is a separate toggle:
Pages project → Metrics → Web Analytics → Enable.

## Licence and brand use

This repository contains three kinds of material, each under different terms.

| What | Where | Terms |
| --- | --- | --- |
| Source code | Everything not listed below (`src/` code, `scripts/`, config files) | [MIT](LICENSE) |
| Games content | `src/data/library.csv`, the game titles and learning outcomes in `src/i18n.ts`, and the game text shown on the site (titles, concepts, materials, how to play, notes) | [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) |
| Brand assets | `public/brand/` (logos, wordmarks, illustrations, doodles, watercolour blobs, favicon) and the names Aavishkaar, Moms for Math and Khel Pitara | All rights reserved |

**Code.** You may reuse, change and redistribute the code, including to run a
games library for your own organisation, under the MIT licence.

**Games content.** © Aavishkaar. You may share and adapt the games for
non-commercial purposes, as long as you credit Aavishkaar (for example
"Game from Moms for Math by Aavishkaar") and release your adaptations under
the same licence. Selling the games, or kits or materials based on them,
needs Aavishkaar's permission.

**Brand assets.** The logos, artwork and names above are not covered by
either licence. If you reuse this code, replace everything in `public/brand/`
with your own branding and don't present your site as Aavishkaar's or as
Moms for Math.

The videos on YouTube and Instagram and the files behind "Materials link" and
"How to play link" stay under their own terms; the site only links to or
embeds them. Fonts load from Google Fonts under their own open licences, and
npm dependencies under theirs.

For permissions, contact Aavishkaar.

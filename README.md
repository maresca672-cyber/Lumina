# LUMINA — Ultimate Entertainment Platform

A dark, broadcast-console styled platform for movies, TV series, playback over a
10-channel rack, and authorized direct downloads.

> **Want the iOS app?** Everything about building and installing the `.ipa`
> lives in **[README-IPA.md](./README-IPA.md)** — cloud build, no Mac needed.

The application is **plain React** — there are no Next.js APIs anywhere in the
site code: no server components, no route handlers, no `next/link`/`next/image`,
no database, no ORM. The only Next files left are the two mount points the
preview harness requires (`src/app/page.tsx`, `src/app/layout.tsx`) plus
`src/app/api/health/route.ts`. A fully framework-free single-file edition ships
at **`public/lumina.html`**.

---

## Install / develop / build

```bash
npm install          # install dependencies
npm run dev          # http://localhost:3000
npm run build        # production build
npm start            # serve the production build
npm run typecheck    # tsc --noEmit
npm run lint         # eslint
```

Configuration lives in **`.env.example`** — copy it to `.env` and fill in your
own TMDb key. Nothing else is required.

---

## Implemented features

**Home**
- Cinematic featured hero with backdrop, synopsis, Play / More info / Download
- Genre routing strip
- Continue Watching · Trending · Popular movies · Top rated · Popular series ·
  Now playing · Coming soon · **Recommended for you** (derived from your
  watchlist) · **Recently released** · **New episodes** · Your watchlist
- Every card: poster, title, year, rating, content type, hover play, watchlist

**Movies & TV**
- Curated rails (popular / top rated / now playing / genre) — unchanged
- **Genre filter, year filter, sort and pagination** over `discover`, rendered
  as an extra results grid; the curated rails are never removed
- Detail modal: backdrop, poster, title, overview, release date, runtime,
  genres, rating, cast, crew, trailer, similar titles, seasons & episodes
- Episode list with descriptions, air dates, per-episode Play / DDL

**Player (patch bay)**
- Three channel types handled honestly: `direct` (native `<video>`), `embed`
  (authorized iframe + 12s load watchdog), `repo` (Stremio manifest)
- Native video engine: play/pause, seek, volume, mute, playback speed 0.5–2×,
  fullscreen (incl. iOS `webkitEnterFullscreen`), buffering indicator, error
  surface
- Keyboard: `space`/`k`, `←`/`→`/`j`/`l`, `↑`/`↓`, `m`, `f`, `p`/`n`, `0`–`9`
- Resume playback from a saved position; position saved every ~4 s, on pause
  and on unload
- Previous / next episode, autoplay-next, live episode counter
- **Automatic channel fallback**: a failure marks the channel amber, keeps the
  same title/season/episode and hands playback to the next untried channel
- **Subtitle engine**: real SRT **and** WebVTT parsing, load from URL, paste, or
  file; language/track selection, delay (±0.25 s), size, colour, backdrop
  colour + opacity, vertical position
- Direct media URL input (mp4 · webm · m3u8), remembered per title+episode

**Server rack**
- All original 10 channels preserved (Vidzy, VidFast, CloudStream Repo, 2Embed,
  SuperEmbed, VidLink, EmbedSu, VidSrc .to/.xyz/.dev)
- Add / edit / delete (with confirmation) / enable / reorder / preferred server /
  fallback order, type (`embed` | `direct` | `repo`), region, quality, URL
  templates, notes — persisted to `localStorage`
- **Health checks** with three honest states: *verified* (a manifest we can
  inspect validated), *unverifiable* (host answered, playback source cannot be
  inspected from a page), *unreachable* (DNS/network/timeout). A channel is
  never called healthy just because its homepage loads.

**Download center**
- Virgil release search (movies / TV / all) with resolve → direct link
- Folder index walk with breadcrumbs, directories, size, resolution, `SxxExx`
- Quality facets **only** where the actual file name carries one (480/720/1080/1440/2160)
- **Download queue**: real byte progress streamed to disk where the File System
  Access API exists; otherwise an honest *browser-managed* hand-off. Status,
  progress, retry, remove, clear, open, copy, duplicate suppression, URL
  validation.

**My Library**
- Continue Watching (with real position / session-time, clearly labelled)
- Favorites · Recently Watched · Completed Episodes
- Per-entry removal, section clears, full erase — all confirmed

**Search**
- Debounced instant search, movie/series filters, trending suggestions,
  search history with **clear history**

**Admin**
- Dashboard with channel status and recent activity
- Server rack, Stremio playback settings, add-on repositories, download sources
- Website settings (title, tagline, description, accent colours)
- **Server health** sweep with legend and per-channel detail
- **Backup & restore**: export JSON (secrets stripped), validated import from
  paste or file, reset to defaults — all confirmed
- Activity logs

**Accessibility & mobile**
- Visible keyboard focus everywhere, skip link, aria labels, focus-safe modals,
  confirmation on every destructive action
- iPhone/Android/tablet/desktop layouts, safe-area insets, no horizontal
  overflow, 7-up mobile nav, `prefers-reduced-motion` honoured

---

## Integrations that need your configuration

| Integration | What to set | Where |
|---|---|---|
| TMDb | your own key, restricted by IP/referrer | `NEXT_PUBLIC_TMDB_KEY` in `.env` |
| Reader relay (CORS fallback) | your own server, or disable | Admin → Download Sources |
| Stremio / CloudStream add-ons | manifest URLs | Admin → Add-on Repos |
| Debrid provider | API key (never exported) | Admin → Stremio Playback |
| Direct media channels | mp4/webm/m3u8 URL templates | Admin → Server Rack → Type `direct` |

---

## Honest limitations

- **No accounts, no database.** Everything personal is in browser
  `localStorage`. Export your configuration before switching browsers/devices.
- **Both download indexes send no `Access-Control-Allow-Origin` header.** A
  page in a browser cannot read them cross-origin. Every request is attempted
  **directly first**; only if the browser refuses does the configurable reader
  relay run (Admin → Download Sources). Turn it off for strict direct-only mode,
  or point it at your own server.
- **Embed channels cannot be health-verified or position-tracked.** An iframe
  that never loads is reported as “did not load within 12 seconds” — never as a
  fabricated health status. Position/resume is real only for `direct` channels;
  embed sessions are recorded as session time and labelled as such.
- **No DRM bypass, no access-control circumvention.** Only lawful, authorized
  sources and user-provided links are supported.
- **HLS** plays natively where the browser supports it (Safari). Elsewhere the
  player says so and offers another channel rather than pretending.
- **`public/lumina.html`** is the framework-free edition. It is kept working
  but was not re-ported to every feature added in this pass; the React app is
  the primary build.

# OTT Pulse India

A live, daily-updating Indian OTT release tracker and curated discovery magazine built with **React 18**, **Vite**, and **Tailwind CSS**, paired with a **once-daily automated Node.js scraper** and **GitHub Actions** pipeline designed for zero-cost static hosting on **Netlify Free** or **Render Free**.

---

## Features

- **Smart Timeline Filters**
  - **Next Day / Soon (`0–3 days`)**: Imminent drops with live IST countdown badges (`Releasing Today`, `Drops in 1 Day`, `Drops in 2 Days`).
  - **Next Week (`4–21 days`)**: Upcoming movies and series scheduled for the next few weeks.
  - **Web Series**: Dedicated filter for upcoming and newly released Indian and global series.
  - **Recent / Last Month**: Recent theatrical-to-OTT crossovers and digital premieres.
  - **Daily Suggestions**: Curated high-rated picks across every mood and language.

- **Indian Language & OTT Platform Filtering**
  - Filter by **Telugu (తెలుగు)**, **Hindi (हिंदी)**, **Tamil (தமிழ்)**, **Kannada (ಕನ್ನಡ)**, **English**, and **Malayalam (മലയാളം)** — matching both primary languages and pan-India dubbed audio tracks.
  - Filter across **Netflix**, **Amazon Prime Video**, **JioHotstar**, **Aha Video**, **Sony LIV**, **ZEE5**, **Apple TV+**, and **Sun NXT**.
  - Chronological **Smart Timeline** sorting (soonest first for upcoming drops, newest first for recent hits) plus manual sorting by Latest Date, Soonest Date, or Highest IMDb rating.

- **Tonight's Cinema Pass (Interactive Roulette)**
  - Choose a mood (*Adrenaline Rush*, *Mind-Bender*, *Feel Good*, *Laugh Riot*, *Spine Chiller*, *Family Binge*) and preferred language, then spin for an instant recommendation with alternative picks.

- **Viewer Utilities**
  - **Official Posters & Trailers**: Verified posters and backdrops enriched from JustWatch India & IMDb, with embedded YouTube trailers or direct YouTube trailer links.
  - **Persistent Saved Watchlist**: Stored locally in browser `localStorage` using deterministic title IDs so bookmarks persist across sessions and daily updates, with WhatsApp watchlist sharing.
  - **1-Click Google Calendar Sync**: Add any upcoming release reminder straight to Google Calendar.
  - **Editorial Daylight & Midnight Themes**: Warm Ivory editorial magazine palette (`Fraunces` + `Plus Jakarta Sans` + `JetBrains Mono`) with a Daylight / Midnight Obsidian toggle.

---

## How the Once-Daily Live Auto-Sync Works

To stay **100% free** on Netlify or Render Static Sites and avoid per-visitor scraping or rate limits, the site uses a **once-daily static snapshot** architecture:

```text
Daily at 10:00 AM IST (GitHub Actions: .github/workflows/daily-ott-sync.yml)
   │
   ▼
1. Runs `npm run scrape` (server/liveScraper.js)
   │  Scrapes 123telugu, OTTAlert, JustWatch India GraphQL, and IMDb Suggestion API
   ▼
2. Writes verified releases & posters to `public/live-releases.json`
   │
   ▼
3. Commits & pushes changes to GitHub
   │
   ▼
4. Netlify / Render auto-rebuilds & serves `dist/` + `live-releases.json` via CDN
   │
   ▼
Visitor opens site -> 0 backend scrape requests! Client-side IST date rollover
automatically updates "Drops in 2 Days" -> "Drops in 1 Day" -> "Releasing Today".
```

---

## Getting Started Locally

### 1. Install Dependencies
```bash
npm install
```

### 2. Refresh Live OTT Data (Optional)
```bash
npm run scrape
```
This runs `server/liveScraper.js` and updates `public/live-releases.json`.

### 3. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000).

### 4. Build for Production
```bash
npm run build
```
Outputs the static production bundle into `dist/`.

---

## Deploying Live (Netlify Free / Render Free)

1. In your GitHub repository, go to **Settings → Actions → General → Workflow permissions**, select **Read and write permissions**, and save (required for the daily workflow to push updated releases).
2. Connect the repository to **Netlify** (`netlify.toml` is pre-configured) or **Render (Static Site)**:
   - **Build Command:** `npm run build`
   - **Publish Directory:** `dist`
3. Trigger **Daily Live OTT Releases Sync** once from the GitHub **Actions** tab (or wait until 10:00 AM IST) to verify automated updates.

---

## Project Structure

```text
├── .github/workflows/
│   └── daily-ott-sync.yml        # GitHub Actions daily 10:00 AM IST scraper job
├── public/
│   └── live-releases.json        # Daily scraped OTT snapshot served statically
├── server/
│   └── liveScraper.js            # Multi-source OTT scraper & poster enricher
├── src/
│   ├── components/
│   │   ├── Navbar.jsx            # Header, search bar, Tonight's Pick, Saved, Theme toggle
│   │   ├── HeroSpotlight.jsx     # Split editorial hero with 2:3 framed poster & rail
│   │   ├── ViewTabs.jsx          # Timeline tabs (Next Day, Next Week, Series, Recent, Picks)
│   │   ├── LanguageFilter.jsx    # Indian language filter pills
│   │   ├── PlatformFilter.jsx    # OTT platform filter pills
│   │   ├── DailyMoodPicker.jsx   # Mood & language suggestion roulette
│   │   ├── ReleaseCard.jsx       # 2:3 poster card with bookmark, rating & trailer trigger
│   │   ├── ReleaseModal.jsx      # Full details, trailer embed, audio tracks & Calendar sync
│   │   ├── WatchlistDrawer.jsx   # Slide-out saved watchlist drawer
│   │   └── Footer.jsx            # Community alerts & quick language links
│   ├── data/
│   │   ├── platformsData.js      # OTT platform colors & metadata
│   │   └── releasesData.js       # Mood & language filter definitions
│   ├── App.jsx                   # Root app, client-side IST timing rollover, filters & sort
│   ├── index.css                 # Editorial theme styles & Tailwind directives
│   └── main.jsx                  # React entry point
├── index.html                    # Google Fonts (Fraunces, Plus Jakarta Sans, JetBrains Mono)
├── netlify.toml                  # Netlify build & cache headers configuration
├── tailwind.config.js            # Custom editorial daylight & obsidian theme palette
└── package.json
```

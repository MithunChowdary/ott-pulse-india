import axios from 'axios';
import * as cheerio from 'cheerio';
import fs from 'fs';
import path from 'path';

const HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
  'Accept-Language': 'en-US,en;q=0.9'
};

const LANG_CODE_MAP = {
  te: 'Telugu',
  hi: 'Hindi',
  ta: 'Tamil',
  kn: 'Kannada',
  ml: 'Malayalam',
  en: 'English',
  bn: 'Bengali',
  mr: 'Marathi',
  pa: 'Punjabi',
  gu: 'Gujarati',
  ko: 'Korean',
  ja: 'Japanese',
  es: 'Spanish',
  fr: 'French',
  de: 'German'
};

const TMDB_PROVIDER_MAP = {
  8: { id: 'netflix', name: 'Netflix' },
  119: { id: 'prime', name: 'Prime Video' },
  9: { id: 'prime', name: 'Prime Video' },
  122: { id: 'hotstar', name: 'JioHotstar' },
  2336: { id: 'hotstar', name: 'JioHotstar' },
  232: { id: 'zee5', name: 'ZEE5' },
  237: { id: 'sonyliv', name: 'Sony LIV' },
  532: { id: 'aha', name: 'Aha Video' },
  309: { id: 'sunnxt', name: 'Sun NXT' },
  315: { id: 'hoichoi', name: 'Hoichoi' },
  482: { id: 'manoramamax', name: 'ManoramaMAX' },
  350: { id: 'apple', name: 'Apple TV+' },
  2: { id: 'apple', name: 'Apple TV+' },
  515: { id: 'mxplayer', name: 'MX Player' },
  561: { id: 'lionsgate', name: 'Lionsgate Play' },
  11: { id: 'other', name: 'MUBI' },
  474: { id: 'other', name: 'ShemarooMe' },
};

const MONTH_MAP = {
  jan: 0, january: 0,
  feb: 1, february: 1,
  mar: 2, march: 2,
  apr: 3, april: 3,
  may: 4,
  jun: 5, june: 5,
  jul: 6, july: 6,
  aug: 7, august: 7,
  sep: 8, sept: 8, september: 8,
  oct: 9, october: 9,
  nov: 10, november: 10,
  dec: 11, december: 11
};

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

function formatISTDate(date = new Date()) {
  return date.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
}

function getTodayIST() {
  const istStr = formatISTDate(new Date());
  return new Date(`${istStr}T00:00:00+05:30`);
}

function shiftISTDate(baseDate, deltaDays) {
  const d = new Date(baseDate);
  d.setDate(d.getDate() + deltaDays);
  return formatISTDate(d);
}

export function normalizePlatform(raw = '') {
  const s = String(raw || '').toLowerCase();
  if (s.includes('netflix')) return { id: 'netflix', name: 'Netflix' };
  if (s.includes('prime')) return { id: 'prime', name: 'Prime Video' };
  if (s.includes('hotstar') || s.includes('disney') || s.includes('jiocinema')) return { id: 'hotstar', name: 'JioHotstar' };
  if (s.includes('aha')) return { id: 'aha', name: 'Aha Video' };
  if (s.includes('sony')) return { id: 'sonyliv', name: 'Sony LIV' };
  if (s.includes('zee')) return { id: 'zee5', name: 'ZEE5' };
  if (s.includes('apple')) return { id: 'apple', name: 'Apple TV+' };
  if (s.includes('sun')) return { id: 'sunnxt', name: 'Sun NXT' };
  if (s.includes('etv')) return { id: 'etvwin', name: 'ETV Win' };
  if (s.includes('hoichoi')) return { id: 'hoichoi', name: 'Hoichoi' };
  if (s.includes('manorama')) return { id: 'manoramamax', name: 'ManoramaMAX' };
  if (s.includes('mx player') || s.includes('mxplayer')) return { id: 'mxplayer', name: 'MX Player' };
  if (s.includes('lionsgate')) return { id: 'lionsgate', name: 'Lionsgate Play' };
  return { id: 'other', name: raw.trim() || 'Other OTT' };
}

function detectLanguageFromScript(text = '', audioLanguages = [], platformId = '') {
  if (!text) return null;
  if (/[\u0C00-\u0C7F]/.test(text)) return 'Telugu';
  if (/[\u0B80-\u0BFF]/.test(text)) return 'Tamil';
  if (/[\u0D00-\u0D7F]/.test(text)) return 'Malayalam';
  if (/[\u0C80-\u0CFF]/.test(text)) return 'Kannada';
  if (/[\u0980-\u09FF]/.test(text)) return 'Bengali';
  if (/[\u0A00-\u0A7F]/.test(text)) return 'Punjabi';
  if (/[\u0900-\u097F]/.test(text)) {
    if (audioLanguages.includes('Marathi') && !audioLanguages.includes('Hindi')) return 'Marathi';
    return 'Hindi';
  }
  if (/[\uAC00-\uD7AF]/.test(text)) return 'Korean';
  if (/[\u3040-\u30FF]/.test(text)) return 'Japanese';
  if (platformId === 'hoichoi') return 'Bengali';
  if (platformId === 'manoramamax') return 'Malayalam';
  if (platformId === 'aha' || platformId === 'etvwin') return 'Telugu';
  if (platformId === 'sunnxt') return 'Tamil';
  return null;
}

function inferLanguage(rawText = '') {
  const s = String(rawText || '').toLowerCase();
  if (/telugu/i.test(s)) return 'Telugu';
  if (/tamil/i.test(s)) return 'Tamil';
  if (/malayalam/i.test(s)) return 'Malayalam';
  if (/kannada/i.test(s)) return 'Kannada';
  if (/bengali/i.test(s)) return 'Bengali';
  if (/marathi/i.test(s)) return 'Marathi';
  if (/punjabi/i.test(s)) return 'Punjabi';
  if (/english/i.test(s)) return 'English';
  if (/korean/i.test(s)) return 'Korean';
  if (/japanese/i.test(s)) return 'Japanese';
  if (/hindi/i.test(s)) return 'Hindi';
  return null;
}

function parseMonthDay(dateStr, refDate) {
  if (!dateStr) return null;
  const trimmed = String(dateStr).trim();
  if (/tba|coming soon|soon|to be announced/i.test(trimmed)) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return trimmed;
  }
  const m = trimmed.match(/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\.?\s+(\d{1,2})(?:,?\s*(\d{4}))?/i);
  if (!m) return null;
  const monthIdx = MONTH_MAP[m[1].toLowerCase()];
  const day = parseInt(m[2], 10);
  if (monthIdx === undefined || isNaN(day) || day < 1 || day > 31) return null;

  let year = m[3] ? parseInt(m[3], 10) : refDate.getFullYear();
  if (!m[3]) {
    const refMonth = refDate.getMonth();
    if (refMonth >= 10 && monthIdx <= 2) {
      year += 1;
    } else if (refMonth <= 1 && monthIdx >= 10) {
      year -= 1;
    }
  }
  const mm = String(monthIdx + 1).padStart(2, '0');
  const dd = String(day).padStart(2, '0');
  return `${year}-${mm}-${dd}`;
}

export function normalizeTitleKey(title = '') {
  return String(title)
    .toLowerCase()
    .replace(/\b(season|s)\s*\d+\b/gi, '')
    .replace(/\(.*?\)/g, '')
    .replace(/[^a-z0-9]/g, '');
}

/**
 * Strict title + optional year matcher to prevent false cross-title enrichments
 * (e.g. prevents "Scam 2010" from matching the 1984 movie "2010").
 */
export function titlesMatch(expectedTitle, candidateTitle, expectedYear = null, candidateYear = null) {
  if (!expectedTitle || !candidateTitle) return false;

  if (expectedYear && candidateYear && Math.abs(Number(candidateYear) - Number(expectedYear)) > 3) {
    return false;
  }

  const keyA = normalizeTitleKey(expectedTitle);
  const keyB = normalizeTitleKey(candidateTitle);
  if (!keyA || !keyB) return false;
  if (keyA === keyB) return true;

  const stopWords = new Set(['the', 'a', 'an', 'of', 'in', 'on', 'and', 'to', 'for', 'season', 'part']);
  const normalizeWord = (w) => w.replace(/(.)\1+/g, '$1');
  const tokenize = (s) => s
    .toLowerCase()
    .replace(/\b(season|s)\s*\d+\b/gi, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(w => w && !stopWords.has(w))
    .map(normalizeWord);

  const a = tokenize(expectedTitle);
  const b = tokenize(candidateTitle);
  if (a.length === 0 || b.length === 0) return keyA === keyB;

  const bSet = new Set(b);
  const overlap = a.filter(w => bSet.has(w)).length;
  const maxLen = Math.max(a.length, b.length);
  return overlap / maxLen >= 0.65;
}

function computeTimingAndLabels(isoDate, type, todayIST, availabilityStatus = null) {
  if (availabilityStatus === 'cancelled') {
    return {
      timing: 'tba',
      releaseDateFormatted: 'Cancelled',
      statusBadge: 'Cancelled',
      badgeColor: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
      countdownHours: 0
    };
  }
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) {
    return {
      timing: type === 'Series' ? 'upcoming_series' : 'tba',
      releaseDateFormatted: 'Date TBA',
      statusBadge: availabilityStatus === 'postponed' ? 'Postponed (TBA)' : 'Date TBA',
      badgeColor: 'bg-zinc-500/20 text-zinc-300 border-zinc-500/30',
      countdownHours: 0
    };
  }

  const target = new Date(`${isoDate}T00:00:00+05:30`);
  const diffDays = Math.round((target.getTime() - todayIST.getTime()) / (1000 * 60 * 60 * 24));
  const formattedDate = target.toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', month: 'short', day: 'numeric', year: 'numeric' });
  const shortDate = target.toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', month: 'short', day: 'numeric' });

  if (diffDays === 0) {
    return {
      timing: 'next_day',
      releaseDateFormatted: `Today (${shortDate})`,
      statusBadge: 'Releasing Today',
      badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
      countdownHours: 6
    };
  }
  if (diffDays === 1) {
    return {
      timing: 'next_day',
      releaseDateFormatted: `In 1 Day (${shortDate})`,
      statusBadge: 'Drops in 1 Day',
      badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
      countdownHours: 24
    };
  }
  if (diffDays > 1 && diffDays <= 3) {
    return {
      timing: 'next_day',
      releaseDateFormatted: `In ${diffDays} Days (${shortDate})`,
      statusBadge: `Drops in ${diffDays} Days`,
      badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
      countdownHours: diffDays * 24
    };
  }
  if (diffDays >= 4 && diffDays <= 21) {
    return {
      timing: 'next_week',
      releaseDateFormatted: formattedDate,
      statusBadge: diffDays <= 7 ? 'Releasing Next Week' : 'Coming Soon',
      badgeColor: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
      countdownHours: diffDays * 24
    };
  }
  if (diffDays > 21) {
    return {
      timing: type === 'Series' ? 'upcoming_series' : 'next_week',
      releaseDateFormatted: formattedDate,
      statusBadge: type === 'Series' ? 'Upcoming Series' : 'Upcoming Release',
      badgeColor: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
      countdownHours: diffDays * 24
    };
  }

  const daysAgo = Math.abs(diffDays);
  if (daysAgo <= 7) {
    return {
      timing: 'last_month',
      releaseDateFormatted: `Just Out (${shortDate})`,
      statusBadge: 'New This Week',
      badgeColor: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
      countdownHours: 0
    };
  }

  return {
    timing: 'last_month',
    releaseDateFormatted: formattedDate,
    statusBadge: 'Streaming Now',
    badgeColor: 'bg-teal-500/20 text-teal-300 border-teal-500/30',
    countdownHours: 0
  };
}

function guessMood(genres = []) {
  const g = genres.join(' ').toLowerCase();
  if (g.includes('horror') || g.includes('supernatural')) return 'Spine Chiller';
  if (g.includes('comedy') || g.includes('satire')) return 'Laugh Riot';
  if (g.includes('action') || g.includes('adventure')) return 'Adrenaline Rush';
  if (g.includes('thriller') || g.includes('mystery') || g.includes('crime') || g.includes('sci-fi')) return 'Mind-Bender';
  if (g.includes('romance') || g.includes('musical') || g.includes('drama')) return 'Feel Good';
  return 'Family Binge';
}

function formatRuntime(mins) {
  if (!mins || isNaN(mins)) return null;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

// 1. Scrape 123telugu live OTT releases table + RSS OTT news enrichment
async function scrape123Telugu(todayIST, sourceErrors) {
  const results = [];
  try {
    const listUrl = 'https://www.123telugu.com/mnews/latest-telugu-movie-theatrical-and-ott-release-dates-list.html';
    const feedUrl = 'https://www.123telugu.com/feed';

    const [listRes, feedRes] = await Promise.allSettled([
      axios.get(listUrl, { headers: HEADERS, timeout: 12000 }),
      axios.get(feedUrl, { headers: HEADERS, timeout: 10000 })
    ]);

    const rssArticles = [];
    if (feedRes.status === 'fulfilled') {
      const $feed = cheerio.load(feedRes.value.data, { xmlMode: true });
      $feed('item').each((_, el) => {
        const t = $feed(el).find('title').text().trim();
        const link = $feed(el).find('link').text().trim();
        if (t && link && /ott|netflix|prime|hotstar|aha|zee5|sony|etv|sun nxt|stream/i.test(t)) {
          rssArticles.push({ title: t, link });
        }
      });
    } else {
      sourceErrors.push(`123telugu RSS failed: ${feedRes.reason?.message || 'unknown error'}`);
    }

    if (listRes.status === 'fulfilled') {
      const $ = cheerio.load(listRes.value.data);
      $('table').each((_, table) => {
        $(table).find('tr').each((__, tr) => {
          const cells = $(tr).find('td, th').map((___, td) => $(td).text().trim()).get();
          if (cells.length < 2) return;
          const left = cells[0];
          const right = cells[1];

          const platMatch = left.match(/\b(Amazon Prime Video|Prime Video|Jio\s*Hotstar|Netflix|Sony\s*LIV|ZEE\s*5|Zee5|Aha\s*Video|Aha|Sun\s*NXT|ETV\s*Win|Apple\s*TV\+?|Hoichoi|Manorama\s*MAX|MX\s*Player|Lionsgate\s*Play)\b/i);
          if (!platMatch) return;

          const platform = normalizePlatform(platMatch[1]);
          const beforePlat = left.slice(0, platMatch.index).trim().replace(/[-–]+$/, '').trim();
          const parenMatch = beforePlat.match(/\(([^)]+)\)/);
          let cleanTitle = beforePlat.replace(/\s*\([^)]*\)\s*/g, ' ').replace(/\s*[-–]\s*$/, '').trim();
          cleanTitle = cleanTitle.replace(/\bS(\d+)\b/, 'Season $1');

          const metaStr = parenMatch ? parenMatch[1] : '';
          const isSeries = /series|show/i.test(metaStr);
          const type = isSeries ? 'Series' : 'Movie';

          const primaryLanguage = inferLanguage(metaStr) || 'Telugu';
          const audioLanguages = [primaryLanguage];
          for (const lang of ['Telugu', 'Hindi', 'Tamil', 'Kannada', 'Malayalam', 'English', 'Bengali', 'Marathi', 'Punjabi']) {
            if (new RegExp(`\\b${lang}\\b`, 'i').test(metaStr) && !audioLanguages.includes(lang)) {
              audioLanguages.push(lang);
            }
          }
          if (/dub/i.test(metaStr) && !audioLanguages.includes('Telugu')) audioLanguages.push('Telugu');

          const releaseDate = parseMonthDay(right, todayIST);
          const isPostponed = /postponed|delayed/i.test(`${left} ${right}`);
          const isCancelled = /cancelled/i.test(`${left} ${right}`);

          if (cleanTitle && cleanTitle.length > 1) {
            results.push({
              title: cleanTitle,
              type,
              primaryLanguage,
              audioLanguages,
              platform: platform.id,
              platformName: platform.name,
              releaseDate,
              ottReleaseDate: releaseDate,
              isDateConfirmed: Boolean(releaseDate),
              isDirectOtt: isSeries,
              availabilityStatus: isCancelled ? 'cancelled' : isPostponed ? 'postponed' : (releaseDate ? undefined : 'upcoming_tba'),
              source: '123telugu'
            });
          }
        });
      });
    } else {
      sourceErrors.push(`123telugu list failed: ${listRes.reason?.message || 'unknown error'}`);
    }

    for (const item of results) {
      const shortPrefix = item.title.split(/\s+/)[0].toLowerCase();
      const matchArt = rssArticles.find(a =>
        a.title.toLowerCase().includes(item.title.toLowerCase()) ||
        (shortPrefix.length >= 3 && new RegExp(`\\b${shortPrefix}\\b`, 'i').test(a.title))
      );
      if (!matchArt) continue;
      try {
        const artRes = await axios.get(matchArt.link, { headers: HEADERS, timeout: 7000 });
        const $art = cheerio.load(artRes.data);
        const ogImg = $art('meta[property="og:image"]').attr('content');
        if (ogImg) item.posterFallback = ogImg;

        const paras = $art('.entry-content p, .penci-entry-content p, article p')
          .map((_, p) => $art(p).text().trim())
          .get()
          .filter(t => t.length > 30);

        const combinedText = paras.slice(0, 3).join(' ');
        if (combinedText && !item.synopsis) {
          item.synopsis = paras.slice(0, 2).join(' ').slice(0, 320);
        }

        const renameMatch = combinedText.match(/([A-Z][A-Za-z0-9\s']+?),?\s+was renamed\s+([A-Z0-9]+)/i);
        if (renameMatch && renameMatch[2].toLowerCase() === item.title.toLowerCase()) {
          item.searchTitle = renameMatch[1].trim();
          item.title = `${renameMatch[1].trim()} (${item.title})`;
        }

        for (const lang of ['Telugu', 'Tamil', 'Hindi', 'Kannada', 'Malayalam', 'English', 'Bengali', 'Marathi', 'Punjabi']) {
          if (new RegExp(`\\b${lang}\\b`, 'i').test(combinedText) && !item.audioLanguages.includes(lang)) {
            item.audioLanguages.push(lang);
          }
        }
      } catch {}
    }
  } catch (err) {
    sourceErrors.push(`123telugu scrape error: ${err.message}`);
  }
  return results;
}

// 2. Scrape OTTAlert.com.in monthly & weekly OTT release tables
async function scrapeOttAlert(todayIST, sourceErrors) {
  const results = [];
  const descriptionsByTitle = new Map();
  try {
    const home = await axios.get('https://ottalert.com.in/', { headers: HEADERS, timeout: 12000 });
    const $home = cheerio.load(home.data);
    const articleUrls = new Set();

    $home('a[href]').each((_, el) => {
      const href = $home(el).attr('href');
      const text = $home(el).text().toLowerCase();
      if (
        href &&
        href.startsWith('https://ottalert.com.in/') &&
        (text.includes('ott releases in') || text.includes('ott releases this week') || text.includes('upcoming ott')) &&
        !href.includes('/category/')
      ) {
        articleUrls.add(href);
      }
    });

    const targets = Array.from(articleUrls).slice(0, 6);
    for (const url of targets) {
      try {
        const page = await axios.get(url, { headers: HEADERS, timeout: 10000 });
        const $ = cheerio.load(page.data);

        $('h2, h3').each((_, h) => {
          const hText = $(h).text().trim();
          const titlePart = hText.split(/[–—-]/)[0].trim();
          const nextP = $(h).nextAll('p').first().text().trim();
          if (titlePart && nextP && nextP.length > 40) {
            descriptionsByTitle.set(normalizeTitleKey(titlePart), nextP);
          }
        });

        $('table').each((_, table) => {
          const rows = $(table).find('tr').toArray();
          if (rows.length < 2) return;

          const headers = $(rows[0]).find('th, td').map((__, c) => $(c).text().trim().toLowerCase()).get();
          const idxDate = headers.findIndex(h => h.includes('date'));
          const idxTitle = headers.findIndex(h => h.includes('title') || h.includes('movie') || h.includes('show'));
          const idxPlat = headers.findIndex(h => h.includes('platform') || h.includes('ott'));
          const idxLang = headers.findIndex(h => h.includes('lang'));
          const idxType = headers.findIndex(h => h.includes('type') || h.includes('format'));

          if (idxDate === -1 || idxTitle === -1 || idxPlat === -1) return;

          for (let ri = 1; ri < rows.length; ri++) {
            const cells = $(rows[ri]).find('td').map((__, td) => $(td).text().trim()).get();
            if (cells.length <= Math.max(idxDate, idxTitle, idxPlat)) continue;

            const rawDate = cells[idxDate];
            const rawTitle = cells[idxTitle];
            const rawPlat = cells[idxPlat];
            const rawLang = idxLang >= 0 ? cells[idxLang] : 'Hindi';
            const rawType = idxType >= 0 ? cells[idxType] : 'Movie';

            if (!rawTitle || /theatre|cinema/i.test(rawPlat)) continue;

            const releaseDate = parseMonthDay(rawDate, todayIST);
            const platform = normalizePlatform(rawPlat);
            const isSeries = /series|show/i.test(rawType);
            const primaryLanguage = inferLanguage(rawLang) || 'Hindi';

            const audioLanguages = [primaryLanguage];
            for (const lang of ['Telugu', 'Tamil', 'Hindi', 'Kannada', 'Malayalam', 'English', 'Bengali', 'Marathi', 'Punjabi']) {
              if (new RegExp(`\\b${lang}\\b`, 'i').test(rawLang) && !audioLanguages.includes(lang)) {
                audioLanguages.push(lang);
              }
            }

            results.push({
              title: rawTitle.replace(/\s*\([^)]*\)\s*/g, '').trim(),
              type: isSeries ? 'Series' : 'Movie',
              primaryLanguage,
              audioLanguages,
              platform: platform.id,
              platformName: platform.name,
              releaseDate,
              ottReleaseDate: releaseDate,
              isDateConfirmed: Boolean(releaseDate),
              isDirectOtt: isSeries,
              synopsis: descriptionsByTitle.get(normalizeTitleKey(rawTitle)) || null,
              source: 'ottalert'
            });
          }
        });
      } catch (innerErr) {
        sourceErrors.push(`OTTAlert page skip (${url}): ${innerErr.message}`);
      }
    }
  } catch (err) {
    sourceErrors.push(`OTTAlert scrape error: ${err.message}`);
  }
  return { items: results, descriptionsByTitle };
}

// 3. Fetch paginated Indian & global OTT catalog from JustWatch GraphQL (India)
const JW_POPULAR_QUERY = `
  query GetIndianTitles($country: Country!, $language: Language!, $first: Int!, $after: String, $sortBy: PopularTitlesSorting!, $filter: TitleFilter) {
    popularTitles(country: $country, first: $first, after: $after, sortBy: $sortBy, filter: $filter) {
      pageInfo { hasNextPage endCursor }
      edges {
        node {
          id
          objectType
          content(country: $country, language: $language) {
            title
            originalTitle
            originalReleaseYear
            originalReleaseDate
            externalIds { imdbId tmdbId }
            posterUrl
            backdrops { backdropUrl }
            shortDescription
            runtime
            ageCertification
            productionCountries
            genres { translation(language: $language) }
            scoring { imdbScore }
            credits { name role }
            clips { provider externalId name }
          }
          offers(country: $country, platform: WEB) {
            monetizationType
            standardWebURL
            audioLanguages
            package { clearName shortName }
          }
        }
      }
    }
  }
`;

function pickJustWatchPrimaryOffer(offers = []) {
  if (!offers.length) return null;
  const preferredOrder = ['FLATRATE', 'FREE', 'ADS'];
  for (const mType of preferredOrder) {
    const found = offers.find(o => o.monetizationType === mType && o.package?.shortName && !['pva', 'sol', 'ahi', 'lpa', 'ena', 'upa'].includes(o.package.shortName));
    if (found) return found;
  }
  return offers.find(o => o.monetizationType === 'FLATRATE' || o.monetizationType === 'FREE') || offers[0];
}

async function fetchJustWatchRecent(todayIST, sourceErrors) {
  const collected = [];
  const currentYear = todayIST.getFullYear();
  const minYear = currentYear - 1;
  const maxYear = currentYear + 1;

  const queries = [
    {
      label: 'IN-Popular-All',
      maxPages: 3,
      variables: {
        country: 'IN',
        language: 'en',
        first: 60,
        sortBy: 'POPULAR',
        filter: {
          packages: ['nfx', 'prv', 'jhs', 'zee', 'snl', 'aha', 'snx', 'hoc', 'mrx', 'mxp', 'lgp', 'atp'],
          releaseYear: { min: minYear, max: maxYear },
          productionCountries: ['IN']
        }
      }
    },
    {
      label: 'IN-Trending-All',
      maxPages: 2,
      variables: {
        country: 'IN',
        language: 'en',
        first: 60,
        sortBy: 'TRENDING',
        filter: {
          packages: ['nfx', 'prv', 'jhs', 'zee', 'snl', 'aha', 'snx', 'hoc', 'mrx', 'mxp', 'lgp', 'atp'],
          releaseYear: { min: minYear, max: maxYear },
          productionCountries: ['IN']
        }
      }
    },
    {
      label: 'IN-Regional-Deep',
      maxPages: 3,
      variables: {
        country: 'IN',
        language: 'en',
        first: 50,
        sortBy: 'POPULAR',
        filter: {
          packages: ['aha', 'snx', 'hoc', 'mrx', 'zee', 'snl', 'sme', 'mxp'],
          releaseYear: { min: minYear, max: maxYear },
          productionCountries: ['IN']
        }
      }
    },
    {
      label: 'Global-Popular',
      maxPages: 2,
      variables: {
        country: 'IN',
        language: 'en',
        first: 50,
        sortBy: 'POPULAR',
        filter: {
          packages: ['nfx', 'prv', 'jhs', 'atp', 'lgp', 'mbi'],
          releaseYear: { min: currentYear, max: maxYear },
          productionCountries: ['US', 'GB', 'KR', 'JP', 'ES', 'FR']
        }
      }
    },
    {
      label: 'Global-Trending',
      maxPages: 1,
      variables: {
        country: 'IN',
        language: 'en',
        first: 45,
        sortBy: 'TRENDING',
        filter: {
          packages: ['nfx', 'prv', 'jhs', 'atp'],
          releaseYear: { min: minYear, max: maxYear },
          productionCountries: ['US', 'GB', 'KR', 'JP']
        }
      }
    }
  ];

  const cutoff = new Date(todayIST);
  cutoff.setDate(cutoff.getDate() - 210);

  for (const batch of queries) {
    let cursor = null;
    for (let page = 0; page < batch.maxPages; page++) {
      try {
        const res = await axios.post('https://apis.justwatch.com/graphql', {
          query: JW_POPULAR_QUERY,
          variables: { ...batch.variables, after: cursor }
        }, { headers: { 'Content-Type': 'application/json' }, timeout: 12000 });

        const payload = res.data?.data?.popularTitles;
        const edges = payload?.edges || [];
        for (const e of edges) {
          const node = e.node;
          const c = node.content;
          if (!c?.title || !c?.originalReleaseDate) continue;

          const relDate = new Date(`${c.originalReleaseDate}T00:00:00+05:30`);
          if (isNaN(relDate.getTime()) || relDate < cutoff) continue;

          const offer = pickJustWatchPrimaryOffer(node.offers || []);
          if (!offer) continue;

          const platform = normalizePlatform(offer.package?.clearName || '');
          const allOfferAudio = Array.from(new Set(
            (node.offers || [])
              .flatMap(o => o.audioLanguages || [])
              .map(code => LANG_CODE_MAP[code])
              .filter(Boolean)
          ));
          const primaryOfferAudio = (offer.audioLanguages || [])
            .map(code => LANG_CODE_MAP[code])
            .filter(Boolean);

          const prodCountries = c.productionCountries || [];
          const scriptLang = detectLanguageFromScript(c.originalTitle, allOfferAudio, platform.id);
          let primaryLanguage = scriptLang || null;

          if (!primaryLanguage) {
            if (!prodCountries.includes('IN')) {
              const countryLangMap = {
                US: 'English', GB: 'English', CA: 'English', AU: 'English', NZ: 'English', IE: 'English',
                KR: 'Korean', JP: 'Japanese', ES: 'Spanish', MX: 'Spanish', AR: 'Spanish',
                FR: 'French', DE: 'German', AT: 'German', IT: 'Italian'
              };
              const byCountry = prodCountries.map(cc => countryLangMap[cc]).find(Boolean);
              primaryLanguage = byCountry || (allOfferAudio.includes('English') ? 'English' : (primaryOfferAudio[0] || allOfferAudio[0] || 'English'));
            } else if (primaryOfferAudio.length === 1) {
              primaryLanguage = primaryOfferAudio[0];
            } else {
              const indianPriority = ['Telugu', 'Tamil', 'Malayalam', 'Kannada', 'Bengali', 'Marathi', 'Punjabi', 'Hindi'];
              const nonHindi = primaryOfferAudio.find(l => l !== 'Hindi' && l !== 'English' && indianPriority.includes(l));
              primaryLanguage = nonHindi || (primaryOfferAudio.includes('Hindi') ? 'Hindi' : allOfferAudio[0] || 'Hindi');
            }
          }

          const audioLanguages = Array.from(new Set([primaryLanguage, ...primaryOfferAudio, ...allOfferAudio]));
          const poster = c.posterUrl
            ? `https://images.justwatch.com${c.posterUrl.replace('{profile}', 's718').replace('{format}', 'jpg')}`
            : null;
          const backdrop = c.backdrops?.[0]?.backdropUrl
            ? `https://images.justwatch.com${c.backdrops[0].backdropUrl.replace('{profile}', 's1440').replace('{format}', 'jpg')}`
            : poster;

          const actors = (c.credits || []).filter(cr => cr.role === 'ACTOR').slice(0, 5).map(cr => cr.name);
          const directors = (c.credits || []).filter(cr => cr.role === 'DIRECTOR').slice(0, 2).map(cr => cr.name);
          const trailerId = (c.clips || []).find(cl => cl.provider === 'YOUTUBE')?.externalId || null;
          const isSeries = node.objectType === 'SHOW';

          collected.push({
            justwatchId: node.id,
            tmdbId: c.externalIds?.tmdbId ? Number(c.externalIds.tmdbId) : null,
            imdbId: c.externalIds?.imdbId || null,
            title: c.title,
            originalTitle: c.originalTitle || c.title,
            type: isSeries ? 'Series' : 'Movie',
            primaryLanguage,
            audioLanguages,
            platform: platform.id,
            platformName: platform.name,
            releaseDate: c.originalReleaseDate,
            theatricalReleaseDate: isSeries ? null : c.originalReleaseDate,
            ottReleaseDate: isSeries ? c.originalReleaseDate : null,
            isDateConfirmed: true,
            isDirectOtt: isSeries,
            poster,
            backdrop,
            synopsis: c.shortDescription || null,
            genre: (c.genres || []).map(g => g.translation).filter(Boolean).slice(0, 3),
            imdbRating: c.scoring?.imdbScore || null,
            certification: c.ageCertification || 'U/A 13+',
            duration: formatRuntime(c.runtime) || (isSeries ? 'Season Release' : '2h 15m'),
            director: directors.join(', ') || 'TBA',
            cast: actors,
            trailerYoutubeId: trailerId,
            watchUrl: offer.standardWebURL || null,
            source: 'justwatch'
          });
        }

        if (!payload?.pageInfo?.hasNextPage || !payload?.pageInfo?.endCursor) break;
        cursor = payload.pageInfo.endCursor;
        await sleep(150);
      } catch (err) {
        sourceErrors.push(`JustWatch ${batch.label} p${page + 1} error: ${err.message}`);
        break;
      }
    }
  }

  return collected;
}

// 4. Official TMDB API v3/v4 integration (activated automatically when TMDB_API_KEY or TMDB_ACCESS_TOKEN is set)
async function tmdbGet(endpoint, params = {}) {
  const token = process.env.TMDB_ACCESS_TOKEN;
  const apiKey = process.env.TMDB_API_KEY;
  if (!token && !apiKey) return null;

  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  const finalParams = token ? params : { ...params, api_key: apiKey };
  const res = await axios.get(`https://api.themoviedb.org/3${endpoint}`, {
    params: finalParams,
    headers,
    timeout: 10000
  });
  return res.data;
}

async function fetchTMDBReleases(todayIST, sourceErrors) {
  if (!process.env.TMDB_ACCESS_TOKEN && !process.env.TMDB_API_KEY) {
    sourceErrors.push('TMDB API skipped: TMDB_API_KEY / TMDB_ACCESS_TOKEN not configured');
    return [];
  }

  const collected = [];
  const startDate = shiftISTDate(todayIST, -120);
  const endDate = shiftISTDate(todayIST, 90);
  const targetLangs = ['te', 'hi', 'ta', 'ml', 'kn', 'bn', 'mr', 'pa', 'en'];

  let genreMap = {};
  try {
    const [mg, tg] = await Promise.all([
      tmdbGet('/genre/movie/list', { language: 'en-US' }),
      tmdbGet('/genre/tv/list', { language: 'en-US' })
    ]);
    for (const g of [...(mg?.genres || []), ...(tg?.genres || [])]) {
      genreMap[g.id] = g.name;
    }
  } catch (err) {
    sourceErrors.push(`TMDB genres error: ${err.message}`);
  }

  for (const mediaType of ['movie', 'tv']) {
    for (const langCode of targetLangs) {
      const maxPages = ['te', 'hi', 'ta', 'ml', 'kn'].includes(langCode) ? 2 : 1;
      for (let page = 1; page <= maxPages; page++) {
        try {
          const dateGteKey = mediaType === 'movie' ? 'primary_release_date.gte' : 'first_air_date.gte';
          const dateLteKey = mediaType === 'movie' ? 'primary_release_date.lte' : 'first_air_date.lte';
          const data = await tmdbGet(`/discover/${mediaType}`, {
            watch_region: 'IN',
            with_watch_monetization_types: 'flatrate|free|ads',
            with_original_language: langCode,
            sort_by: 'popularity.desc',
            [dateGteKey]: startDate,
            [dateLteKey]: endDate,
            page
          });

          const results = data?.results || [];
          for (const row of results.slice(0, 12)) {
            let platform = { id: 'other', name: 'OTT' };
            let theatricalDate = row.release_date || row.first_air_date || null;
            let ottDate = mediaType === 'tv' ? theatricalDate : null;
            let director = 'Featured Crew';
            let cast = [];
            let trailerYoutubeId = null;

            try {
              const detail = await tmdbGet(`/${mediaType}/${row.id}`, {
                append_to_response: 'watch/providers,release_dates,credits,videos'
              });

              const inProviders = detail?.['watch/providers']?.results?.IN;
              const flatrate = [...(inProviders?.flatrate || []), ...(inProviders?.free || []), ...(inProviders?.ads || [])];
              if (flatrate.length > 0) {
                const known = flatrate.find(p => TMDB_PROVIDER_MAP[p.provider_id]) || flatrate[0];
                platform = TMDB_PROVIDER_MAP[known.provider_id] || normalizePlatform(known.provider_name);
              }

              if (mediaType === 'movie' && detail?.release_dates?.results) {
                const inRel = detail.release_dates.results.find(r => r.iso_3166_1 === 'IN');
                const digital = inRel?.release_dates?.find(d => d.type === 4);
                const theatrical = inRel?.release_dates?.find(d => d.type === 3);
                if (digital?.release_date) ottDate = digital.release_date.slice(0, 10);
                if (theatrical?.release_date) theatricalDate = theatrical.release_date.slice(0, 10);
              }

              cast = (detail?.credits?.cast || []).slice(0, 5).map(c => c.name);
              const dirs = (detail?.credits?.crew || []).filter(c => c.job === 'Director').slice(0, 2).map(c => c.name);
              if (dirs.length) director = dirs.join(', ');

              const ytTrailer = (detail?.videos?.results || []).find(v => v.site === 'YouTube' && v.type === 'Trailer');
              if (ytTrailer?.key) trailerYoutubeId = ytTrailer.key;
            } catch {}

            const primaryLanguage = LANG_CODE_MAP[row.original_language] || LANG_CODE_MAP[langCode] || 'Hindi';
            const effectiveDate = ottDate || theatricalDate;
            collected.push({
              tmdbId: row.id,
              title: row.title || row.name,
              originalTitle: row.original_title || row.original_name || row.title || row.name,
              type: mediaType === 'tv' ? 'Series' : 'Movie',
              primaryLanguage,
              audioLanguages: [primaryLanguage],
              platform: platform.id,
              platformName: platform.name,
              releaseDate: effectiveDate,
              theatricalReleaseDate: mediaType === 'tv' ? null : theatricalDate,
              ottReleaseDate: ottDate,
              isDateConfirmed: Boolean(effectiveDate),
              isDirectOtt: mediaType === 'tv' || (ottDate && !theatricalDate),
              poster: row.poster_path ? `https://image.tmdb.org/t/p/w780${row.poster_path}` : null,
              backdrop: row.backdrop_path ? `https://image.tmdb.org/t/p/w1280${row.backdrop_path}` : null,
              synopsis: row.overview || null,
              genre: (row.genre_ids || []).map(id => genreMap[id]).filter(Boolean).slice(0, 3),
              imdbRating: row.vote_average && row.vote_average > 0 ? Number(row.vote_average.toFixed(1)) : null,
              cast,
              director,
              trailerYoutubeId,
              source: 'tmdb'
            });
            await sleep(80);
          }
          if (page >= (data?.total_pages || 1)) break;
        } catch (err) {
          sourceErrors.push(`TMDB discover/${mediaType} (${langCode} p${page}) error: ${err.message}`);
          break;
        }
      }
    }
  }

  return collected;
}

// 5. Enrich missing fields via JustWatch Single Search + IMDb Suggestion API
async function lookupIMDb(cleanTitle, expectedYear = null) {
  try {
    const first = cleanTitle.charAt(0).toLowerCase().replace(/[^a-z0-9]/g, 'x') || 'x';
    const url = `https://v3.sg.media-imdb.com/suggestion/${first}/${encodeURIComponent(cleanTitle)}.json`;
    const res = await axios.get(url, { timeout: 6000 });
    const list = res.data?.d || [];
    const matching = list.filter(item => item.i?.imageUrl && titlesMatch(cleanTitle, item.l, expectedYear, item.y));
    const recent = matching.find(item => !expectedYear || !item.y || Math.abs(item.y - expectedYear) <= 2);
    return recent || matching[0] || null;
  } catch {
    return null;
  }
}

async function lookupJustWatchSingle(cleanTitle, expectedType = 'Movie', expectedYear = null) {
  try {
    const res = await axios.post('https://apis.justwatch.com/graphql', {
      query: `
        query SearchTitle($country: Country!, $language: Language!, $query: String!) {
          popularTitles(country: $country, first: 5, filter: { searchQuery: $query }) {
            edges {
              node {
                id
                objectType
                content(country: $country, language: $language) {
                  title
                  originalTitle
                  originalReleaseYear
                  originalReleaseDate
                  externalIds { imdbId tmdbId }
                  posterUrl
                  backdrops { backdropUrl }
                  shortDescription
                  runtime
                  ageCertification
                  genres { translation(language: $language) }
                  scoring { imdbScore }
                  credits { name role }
                  clips { provider externalId name }
                }
                offers(country: $country, platform: WEB) {
                  monetizationType
                  standardWebURL
                  audioLanguages
                  package { clearName shortName }
                }
              }
            }
          }
        }
      `,
      variables: { country: 'IN', language: 'en', query: cleanTitle }
    }, { headers: { 'Content-Type': 'application/json' }, timeout: 7000 });

    const edges = res.data?.data?.popularTitles?.edges || [];
    const matching = edges.filter(e =>
      titlesMatch(cleanTitle, e.node?.content?.title, expectedYear, e.node?.content?.originalReleaseYear)
    );
    const typeObj = expectedType === 'Series' ? 'SHOW' : 'MOVIE';
    const exactTypeMatch = matching.find(e => e.node?.objectType === typeObj);
    return (exactTypeMatch || matching[0])?.node || null;
  } catch {
    return null;
  }
}

async function enrichItem(item, todayIST) {
  const cleanTitle = (item.searchTitle || item.title)
    .replace(/\s*\(?(Season|S)\s*\d+\)?/gi, '')
    .trim();

  const expectedYear = item.releaseDate ? Number(item.releaseDate.slice(0, 4)) : todayIST.getFullYear();
  const hasRichMetadata = Boolean(
    item.poster &&
    item.synopsis &&
    item.cast?.length &&
    (item.tmdbId || item.imdbId || item.justwatchId)
  );

  // Avoid unnecessary repeated API calls for already-verified complete records
  const recentlyVerified =
    item.lastVerifiedAt &&
    (Date.now() - new Date(item.lastVerifiedAt).getTime()) < 5 * 24 * 60 * 60 * 1000;

  if (hasRichMetadata && recentlyVerified) {
    return item;
  }

  const [jwNode, imdbMatch] = await Promise.all([
    item.poster && item.synopsis && item.cast?.length && item.justwatchId
      ? Promise.resolve(null)
      : lookupJustWatchSingle(cleanTitle, item.type, expectedYear),
    item.imdbId && item.poster ? Promise.resolve(null) : lookupIMDb(cleanTitle, expectedYear)
  ]);

  const jwContent = jwNode?.content;
  let poster = item.poster || null;
  let backdrop = item.backdrop || null;

  const jwPoster = jwContent?.posterUrl
    ? `https://images.justwatch.com${jwContent.posterUrl.replace('{profile}', 's718').replace('{format}', 'jpg')}`
    : null;
  const jwBackdrop = jwContent?.backdrops?.[0]?.backdropUrl
    ? `https://images.justwatch.com${jwContent.backdrops[0].backdropUrl.replace('{profile}', 's1440').replace('{format}', 'jpg')}`
    : null;
  const imdbPoster = imdbMatch?.i?.imageUrl || null;

  if (!poster) {
    poster = jwPoster || imdbPoster || item.posterFallback || null;
  }
  if (!backdrop) {
    backdrop = jwBackdrop || poster;
  }

  const jwActors = (jwContent?.credits || []).filter(c => c.role === 'ACTOR').slice(0, 5).map(c => c.name);
  const imdbActors = imdbMatch?.s ? imdbMatch.s.split(',').map(s => s.trim()).filter(Boolean) : [];
  const cast = item.cast?.length ? item.cast : (jwActors.length ? jwActors : imdbActors);

  const jwDirectors = (jwContent?.credits || []).filter(c => c.role === 'DIRECTOR').slice(0, 2).map(c => c.name);
  const director = item.director && item.director !== 'TBA' ? item.director : (jwDirectors.join(', ') || 'Featured Crew');

  const genres = item.genre?.length
    ? item.genre
    : (jwContent?.genres || []).map(g => g.translation).filter(Boolean).slice(0, 3);

  const audioFromJW = (jwNode?.offers?.[0]?.audioLanguages || [])
    .map(c => LANG_CODE_MAP[c])
    .filter(Boolean);

  const audioLanguages = Array.from(new Set([...(item.audioLanguages || [item.primaryLanguage]), ...audioFromJW]));
  const platToken = (item.platformName || '').toLowerCase().split(' ')[0];
  const jwOfferUrl = jwNode?.offers?.find(o => o.package?.clearName?.toLowerCase().includes(platToken))?.standardWebURL || null;
  const trailerId = item.trailerYoutubeId || (jwContent?.clips || []).find(cl => cl.provider === 'YOUTUBE')?.externalId || null;

  const realRating =
    (typeof item.imdbRating === 'number' && item.imdbRating > 0 ? item.imdbRating : null) ||
    (jwContent?.scoring?.imdbScore > 0 ? jwContent.scoring.imdbScore : null);

  return {
    ...item,
    justwatchId: item.justwatchId || jwNode?.id || null,
    tmdbId: item.tmdbId || (jwContent?.externalIds?.tmdbId ? Number(jwContent.externalIds.tmdbId) : null),
    imdbId: item.imdbId || jwContent?.externalIds?.imdbId || (imdbMatch?.id?.startsWith('tt') ? imdbMatch.id : null),
    originalTitle: item.originalTitle || jwContent?.originalTitle || item.title,
    theatricalReleaseDate: item.theatricalReleaseDate || (item.type === 'Movie' && jwContent?.originalReleaseDate ? jwContent.originalReleaseDate : null),
    poster,
    backdrop,
    cast: cast.length ? cast : ['Ensemble Cast'],
    director,
    genre: genres.length ? genres : [item.type === 'Series' ? 'Web Series' : 'Drama'],
    imdbRating: realRating ? Number(Number(realRating).toFixed(1)) : null,
    certification: item.certification || jwContent?.ageCertification || 'U/A 13+',
    duration: item.duration || formatRuntime(jwContent?.runtime) || (item.type === 'Series' ? 'Season Release' : '2h 15m'),
    synopsis: item.synopsis || jwContent?.shortDescription || `${item.title} streaming in ${audioLanguages.join(', ')} on ${item.platformName}.`,
    audioLanguages,
    trailerYoutubeId: trailerId,
    watchUrl: item.watchUrl || jwOfferUrl || getPlatformFallbackUrl(item.platform)
  };
}

function getPlatformFallbackUrl(platformId) {
  const map = {
    netflix: 'https://www.netflix.com/in/',
    prime: 'https://www.primevideo.com/',
    hotstar: 'https://www.hotstar.com/in',
    aha: 'https://www.aha.video/',
    sonyliv: 'https://www.sonyliv.com/',
    zee5: 'https://www.zee5.com/',
    apple: 'https://tv.apple.com/in',
    sunnxt: 'https://www.sunnxt.com/',
    hoichoi: 'https://www.hoichoi.tv/',
    manoramamax: 'https://www.manoramamax.com/',
    etvwin: 'https://www.etvwin.com/',
    mxplayer: 'https://www.mxplayer.in/',
    lionsgate: 'https://lionsgateplay.com/'
  };
  return map[platformId] || 'https://www.justwatch.com/in';
}

const KNOWN_OVERRIDES = {
  scam2010: {
    primaryLanguage: 'Hindi',
    audioLanguages: ['Hindi', 'Telugu', 'Tamil'],
    director: 'Hansal Mehta',
    genre: ['Biography', 'Crime', 'Drama'],
    synopsis: 'Inspired by the Subrata Roy Sahara saga, Hansal Mehta chronicles the rise and fall of one of India’s most controversial financial empires on Sony LIV.',
    isMustWatch: true,
    clearWrongMeta: true
  },
  jailer2: { primaryLanguage: 'Tamil', audioLanguages: ['Tamil', 'Telugu', 'Hindi', 'Kannada', 'Malayalam'], releaseDate: '2026-11-14', isMustWatch: true },
  scene: { primaryLanguage: 'Tamil', audioLanguages: ['Tamil', 'Telugu', 'Kannada', 'Malayalam', 'Hindi'], isMustWatch: true },
  mookuthiamman2: { primaryLanguage: 'Tamil', audioLanguages: ['Tamil', 'Telugu', 'Hindi', 'Kannada', 'Malayalam'] },
  ranabaali: { primaryLanguage: 'Telugu', audioLanguages: ['Telugu', 'Hindi', 'Tamil', 'Kannada', 'Malayalam'], releaseDate: '2026-11-13', isMustWatch: true },
  itluarjuna: { primaryLanguage: 'Telugu', audioLanguages: ['Telugu', 'Tamil', 'Hindi', 'Kannada', 'Malayalam'], isMustWatch: true },
  itlluarjuna: { primaryLanguage: 'Telugu', audioLanguages: ['Telugu', 'Tamil', 'Hindi', 'Kannada', 'Malayalam'], isMustWatch: true },
  premadaoorali: { primaryLanguage: 'Kannada', audioLanguages: ['Kannada', 'Telugu', 'Tamil', 'Hindi', 'Malayalam'], releaseDate: '2026-11-20', isMustWatch: true },
  drishyam3: { primaryLanguage: 'Malayalam', audioLanguages: ['Malayalam', 'Kannada', 'Tamil', 'Telugu', 'Hindi'] },
  baththa: { primaryLanguage: 'Tamil', audioLanguages: ['Tamil', 'Telugu'], releaseDate: '2026-10-29' },
  panchayat: { primaryLanguage: 'Hindi', audioLanguages: ['Hindi'], isMustWatch: true, isDailyPick: true },
  osaathire: { primaryLanguage: 'Hindi', audioLanguages: ['Hindi'], isMustWatch: true },
  daayra: { primaryLanguage: 'Hindi', audioLanguages: ['Hindi'], releaseDate: '2026-11-13', isMustWatch: true, isDailyPick: true },
  drhassan: { primaryLanguage: 'Hindi', audioLanguages: ['Hindi', 'Tamil', 'Telugu'], isMustWatch: true },
  rudravanamps: { primaryLanguage: 'Telugu', audioLanguages: ['Telugu'] },
  aadarshakutumbamhouseno47: { primaryLanguage: 'Telugu', audioLanguages: ['Telugu'] },
  '418': { primaryLanguage: 'Telugu', audioLanguages: ['Telugu'], releaseDate: '2026-11-20' },
  haiku: { primaryLanguage: 'Tamil', audioLanguages: ['Tamil', 'Telugu'], releaseDate: '2026-11-20' },
  parivarikmanuranjan: { primaryLanguage: 'Hindi', audioLanguages: ['Hindi'], releaseDate: '2026-11-13' },
  studentoftheyearafterdark: { primaryLanguage: 'Hindi', audioLanguages: ['Hindi', 'Telugu', 'Tamil', 'Kannada'], releaseDate: '2026-11-13' },
  bladerunner2099: { primaryLanguage: 'English', audioLanguages: ['English', 'Hindi', 'Tamil', 'Telugu'], isMustWatch: true },
  thehuntingwives: { primaryLanguage: 'English', audioLanguages: ['English', 'Hindi'] },
  anbilavan: { primaryLanguage: 'Tamil', audioLanguages: ['Tamil', 'Telugu', 'Hindi', 'Kannada', 'Malayalam'] },
  vibe: { primaryLanguage: 'Telugu', audioLanguages: ['Telugu', 'Tamil', 'Hindi'] },
  dnk: { primaryLanguage: 'Telugu', audioLanguages: ['Telugu', 'Tamil', 'Hindi', 'Kannada', 'Malayalam'], isMustWatch: true },
  donganaakodukudnk: { primaryLanguage: 'Telugu', audioLanguages: ['Telugu', 'Tamil', 'Hindi', 'Kannada', 'Malayalam'], isMustWatch: true }
};

function findMatchKey(item, mergedMap) {
  if (item.tmdbId && mergedMap.has(`tmdb:${item.tmdbId}`)) return `tmdb:${item.tmdbId}`;
  if (item.imdbId && mergedMap.has(`imdb:${item.imdbId}`)) return `imdb:${item.imdbId}`;
  if (item.justwatchId && mergedMap.has(`jw:${item.justwatchId}`)) return `jw:${item.justwatchId}`;

  const titleKey = normalizeTitleKey(item.title);
  if (!titleKey) return null;
  const fallbackKey = `title:${titleKey}|${(item.type || 'Movie').toLowerCase()}`;
  if (mergedMap.has(fallbackKey)) return fallbackKey;

  for (const [k, existing] of mergedMap.entries()) {
    if (existing.type === item.type && normalizeTitleKey(existing.title) === titleKey) {
      return k;
    }
  }
  return fallbackKey;
}

function mergeRecord(existing, incoming) {
  if (!existing) {
    return {
      ...incoming,
      sources: Array.from(new Set(incoming.sources || (incoming.source ? [incoming.source] : [])))
    };
  }

  const ottNewsSources = new Set(['123telugu', 'ottalert', 'tmdb']);
  const incomingHasOttDate = ottNewsSources.has(incoming.source) && incoming.ottReleaseDate;
  const existingHasOttDate = ottNewsSources.has(existing.source) && existing.ottReleaseDate;

  const preferredReleaseDate = incomingHasOttDate
    ? incoming.ottReleaseDate
    : existingHasOttDate
      ? existing.ottReleaseDate
      : (incoming.releaseDate || existing.releaseDate || null);

  const isPostponed =
    Boolean(existing.releaseDate && preferredReleaseDate && preferredReleaseDate > existing.releaseDate && existing.source === incoming.source) ||
    Boolean(incoming.availabilityStatus === 'postponed');

  return {
    ...incoming,
    ...existing,
    tmdbId: existing.tmdbId || incoming.tmdbId || null,
    imdbId: existing.imdbId || incoming.imdbId || null,
    justwatchId: existing.justwatchId || incoming.justwatchId || null,
    originalTitle: existing.originalTitle || incoming.originalTitle || existing.title,
    primaryLanguage: existing.source === 'existing' ? (incoming.primaryLanguage || existing.primaryLanguage) : (existing.primaryLanguage || incoming.primaryLanguage),
    platform: incoming.source !== 'existing' && incoming.platform && incoming.platform !== 'other' ? incoming.platform : existing.platform,
    platformName: incoming.source !== 'existing' && incoming.platform && incoming.platform !== 'other' ? incoming.platformName : existing.platformName,
    releaseDate: preferredReleaseDate,
    theatricalReleaseDate: existing.theatricalReleaseDate || incoming.theatricalReleaseDate || null,
    ottReleaseDate: existing.ottReleaseDate || incoming.ottReleaseDate || null,
    isDateConfirmed: Boolean(preferredReleaseDate),
    availabilityStatus: incoming.availabilityStatus || (isPostponed ? 'postponed' : existing.availabilityStatus),
    isPostponed: isPostponed || existing.isPostponed || false,
    poster: existing.poster && !existing.poster.includes('placehold.co') ? existing.poster : (incoming.poster || existing.poster),
    backdrop: existing.backdrop && !existing.backdrop.includes('placehold.co') ? existing.backdrop : (incoming.backdrop || existing.backdrop),
    synopsis: existing.synopsis && !existing.synopsis.includes('Peter Hyams') ? existing.synopsis : (incoming.synopsis || existing.synopsis),
    cast: existing.cast?.length && existing.cast[0] !== 'Ensemble Cast' ? existing.cast : (incoming.cast || existing.cast),
    genre: existing.genre?.length ? existing.genre : (incoming.genre || existing.genre),
    imdbRating: incoming.imdbRating || existing.imdbRating || null,
    trailerYoutubeId: existing.trailerYoutubeId || incoming.trailerYoutubeId || null,
    watchUrl: (incoming.watchUrl && incoming.source !== 'existing') ? incoming.watchUrl : (existing.watchUrl || incoming.watchUrl),
    audioLanguages: Array.from(new Set([...(existing.audioLanguages || []), ...(incoming.audioLanguages || [])])),
    sources: Array.from(new Set([...(existing.sources || (existing.source ? [existing.source] : [])), ...(incoming.sources || (incoming.source ? [incoming.source] : []))])),
    source: existing.source !== 'existing' ? existing.source : incoming.source
  };
}

function loadPreviousSnapshot(outPath) {
  try {
    if (!fs.existsSync(outPath)) return new Map();
    const raw = JSON.parse(fs.readFileSync(outPath, 'utf8'));
    const map = new Map();
    for (const r of raw.releases || []) {
      if (!r?.title) continue;
      map.set(r.id, { ...r });
    }
    return map;
  } catch {
    return new Map();
  }
}

export async function scrapeLiveReleases(options = {}) {
  const startedAt = new Date();
  const todayIST = getTodayIST();
  const outPath = options.outPath || path.resolve('public/live-releases.json');
  const previousById = loadPreviousSnapshot(outPath);
  const sourceErrors = [];

  const [teluguList, ottAlertData, jwList, tmdbList] = await Promise.all([
    scrape123Telugu(todayIST, sourceErrors),
    scrapeOttAlert(todayIST, sourceErrors),
    fetchJustWatchRecent(todayIST, sourceErrors),
    fetchTMDBReleases(todayIST, sourceErrors)
  ]);

  const retentionCutoff = shiftISTDate(todayIST, -210);
  const mergedMap = new Map();

  // Priority order: local OTT news -> official TMDB -> JustWatch India -> retained previous valid records
  const allCandidates = [...teluguList, ...ottAlertData.items, ...tmdbList, ...jwList];
  for (const item of allCandidates) {
    const key = findMatchKey(item, mergedMap);
    if (!key) continue;
    mergedMap.set(key, mergeRecord(mergedMap.get(key), item));
  }

  // Safely retain valid existing records not returned in today's top API pages (Requirement: avoid deleting valid records)
  let preservedCount = 0;
  for (const prev of previousById.values()) {
    const isWithinWindow = !prev.releaseDate || prev.releaseDate >= retentionCutoff || prev.isMustWatch;
    if (!isWithinWindow) continue;
    const key = findMatchKey(prev, mergedMap);
    if (!key) continue;
    if (!mergedMap.has(key)) {
      mergedMap.set(key, { ...prev, source: prev.source || 'retained', sources: prev.sources || [prev.source || 'retained'] });
      preservedCount++;
    } else {
      mergedMap.set(key, mergeRecord(mergedMap.get(key), { ...prev, source: 'existing' }));
    }
  }

  const rawItems = Array.from(mergedMap.values());
  const enriched = [];
  for (let i = 0; i < rawItems.length; i += 10) {
    const batch = rawItems.slice(i, i + 10);
    const done = await Promise.all(batch.map(item => enrichItem(item, todayIST)));
    enriched.push(...done);
  }

  const nowIso = new Date().toISOString();
  const usedIds = new Set();
  let newlyAddedCount = 0;
  let updatedCount = 0;
  let unchangedCount = 0;
  const newlyAddedSample = [];
  const updatedSample = [];

  const finalItems = enriched
    .filter(item => Boolean(item.poster) || item.source === '123telugu' || item.source === 'ottalert' || item.source === 'tmdb')
    .map((item) => {
      const key = normalizeTitleKey(item.title);
      const override = KNOWN_OVERRIDES[key] || {};
      const primaryLanguage = override.primaryLanguage || item.primaryLanguage || 'Hindi';
      const audioLanguages = Array.from(new Set([...(override.audioLanguages || []), ...(item.audioLanguages || [primaryLanguage])]));
      const effectiveDate = override.releaseDate || item.releaseDate || null;
      const isDateConfirmed = Boolean(effectiveDate && /^\d{4}-\d{2}-\d{2}$/.test(effectiveDate));
      const todayIso = formatISTDate(todayIST);
      const defaultStatus = !isDateConfirmed
        ? 'upcoming_tba'
        : effectiveDate > todayIso
          ? 'upcoming_confirmed'
          : 'streaming';
      const availabilityStatus = override.availabilityStatus || item.availabilityStatus || defaultStatus;
      const timingInfo = computeTimingAndLabels(effectiveDate, item.type, todayIST, availabilityStatus);
      const imdbRating = typeof item.imdbRating === 'number' && item.imdbRating > 0 ? Number(item.imdbRating.toFixed(1)) : null;
      const safePoster = item.poster || `https://placehold.co/600x900/111113/fafafa?text=${encodeURIComponent(item.title)}`;

      // Clean poisoned cross-match fields when override flags wrong historical enrichment
      const director = override.director || (override.clearWrongMeta ? 'Featured Crew' : item.director);
      const genre = override.genre || item.genre;
      const synopsis = override.synopsis || item.synopsis;
      const backdrop = override.clearWrongMeta ? safePoster : (item.backdrop || safePoster);
      const trailerYoutubeId = override.clearWrongMeta ? null : item.trailerYoutubeId;

      let stableId = `ott-${(item.type || 'movie').toLowerCase()}-${key.slice(0, 28)}`;
      if (usedIds.has(stableId)) {
        stableId = `${stableId}-${effectiveDate || 'tba'}`;
      }
      if (usedIds.has(stableId)) return null;
      usedIds.add(stableId);

      const prevRecord = previousById.get(stableId);
      const changed = prevRecord && (
        prevRecord.releaseDate !== effectiveDate ||
        prevRecord.platform !== item.platform ||
        prevRecord.availabilityStatus !== availabilityStatus
      );
      if (!prevRecord) {
        newlyAddedCount++;
        if (newlyAddedSample.length < 15) newlyAddedSample.push(item.title);
      } else if (changed) {
        updatedCount++;
        if (updatedSample.length < 15) updatedSample.push(item.title);
      } else {
        unchangedCount++;
      }

      return {
        id: stableId,
        tmdbId: item.tmdbId || null,
        imdbId: item.imdbId || null,
        justwatchId: item.justwatchId || null,
        title: item.title,
        originalTitle: item.originalTitle || item.title,
        type: item.type || 'Movie',
        primaryLanguage,
        audioLanguages,
        hasSubtitles: true,
        platform: item.platform || 'other',
        platformName: item.platformName || 'Other OTT',
        releaseDate: effectiveDate,
        theatricalReleaseDate: item.theatricalReleaseDate || null,
        ottReleaseDate: item.ottReleaseDate || (item.isDirectOtt ? effectiveDate : null),
        isDateConfirmed,
        isDirectOtt: Boolean(item.isDirectOtt),
        availabilityStatus,
        releaseDateFormatted: timingInfo.releaseDateFormatted,
        timing: timingInfo.timing,
        statusBadge: timingInfo.statusBadge,
        badgeColor: timingInfo.badgeColor,
        countdownHours: timingInfo.countdownHours,
        genre,
        imdbRating,
        certification: item.certification || 'U/A 13+',
        duration: item.duration || (item.type === 'Series' ? 'Season Release' : '2h 15m'),
        director,
        cast: item.cast,
        synopsis,
        poster: safePoster,
        backdrop,
        trailerYoutubeId,
        watchUrl: item.watchUrl || getPlatformFallbackUrl(item.platform),
        isMustWatch: Boolean(override.isMustWatch || (imdbRating !== null && imdbRating >= 7.5) || timingInfo.timing === 'next_day'),
        isDailyPick: Boolean(override.isDailyPick || (imdbRating !== null && imdbRating >= 7.0) || timingInfo.timing === 'next_day' || timingInfo.timing === 'next_week'),
        mood: guessMood(genre),
        source: item.source,
        sources: Array.from(new Set(item.sources || [item.source])),
        lastUpdatedAt: !prevRecord || changed ? nowIso : (prevRecord.lastUpdatedAt || nowIso),
        lastVerifiedAt: nowIso
      };
    })
    .filter(Boolean)
    .sort((a, b) => (b.releaseDate || '').localeCompare(a.releaseDate || ''));

  const finishedAt = new Date();
  const activeSources = ['123telugu.com', 'ottalert.com.in', 'JustWatch India', 'IMDb'];
  if (tmdbList.length > 0) activeSources.push('TMDB API');

  return {
    updatedAt: finishedAt.toISOString(),
    todayIST: formatISTDate(todayIST),
    count: finalItems.length,
    sources: activeSources,
    syncReport: {
      startedAt: startedAt.toISOString(),
      finishedAt: finishedAt.toISOString(),
      durationMs: finishedAt.getTime() - startedAt.getTime(),
      newlyAddedCount,
      updatedCount,
      unchangedCount,
      preservedCount,
      totalCount: finalItems.length,
      sourceCounts: {
        '123telugu': teluguList.length,
        ottalert: ottAlertData.items.length,
        justwatch: jwList.length,
        tmdb: tmdbList.length
      },
      skippedOrFailedSources: sourceErrors,
      newlyAddedSample,
      updatedSample
    },
    releases: finalItems
  };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]).endsWith('liveScraper.js');
if (isMain) {
  scrapeLiveReleases().then((payload) => {
    const outPath = path.resolve('public/live-releases.json');
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, JSON.stringify(payload, null, 2));
    console.log(`✅ Scraped ${payload.count} unique OTT releases -> ${outPath}`);
    console.log('Sync report:', JSON.stringify(payload.syncReport, null, 2));
    console.log('Breakdown by timing:', payload.releases.reduce((acc, r) => { acc[r.timing] = (acc[r.timing] || 0) + 1; return acc; }, {}));
    console.log('Breakdown by primaryLanguage:', payload.releases.reduce((acc, r) => { acc[r.primaryLanguage] = (acc[r.primaryLanguage] || 0) + 1; return acc; }, {}));
    console.log('Breakdown by platform:', payload.releases.reduce((acc, r) => { acc[r.platform] = (acc[r.platform] || 0) + 1; return acc; }, {}));
  }).catch((err) => {
    console.error('❌ Scrape failed:', err);
    process.exit(1);
  });
}

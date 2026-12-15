import { CORE_LANGUAGES, LANGUAGES } from '../data/releasesData.js';
import { PLATFORMS, KNOWN_PLATFORM_IDS } from '../data/platformsData.js';

const CORE_LANGUAGE_SET = new Set(CORE_LANGUAGES);

function normalizeKeyPart(value = '') {
  return String(value)
    .toLowerCase()
    .replace(/\(.*?\)/g, '')
    .replace(/[^a-z0-9]/g, '');
}

export function normalizeGenreLabel(rawGenre = '') {
  const g = String(rawGenre || '').trim();
  if (!g) return '';
  if (/sci[- ]?fi|science[- ]?fiction/i.test(g)) return 'Sci-Fi';
  if (/action|adventure/i.test(g) && g.includes('&')) return g;
  return g;
}

export function getTodayISTString(now = new Date()) {
  return now.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
}

function addDaysIST(baseIso, deltaDays) {
  const dt = new Date(`${baseIso}T00:00:00+05:30`);
  dt.setDate(dt.getDate() + deltaDays);
  return getTodayISTString(dt);
}

/**
 * Deduplicates releases by deterministic ID and normalized (title + type + year) key
 * so no movie or series is ever counted twice in filtered lists or facet badges.
 */
export function deduplicateReleases(releases = []) {
  const seenIds = new Set();
  const seenTitleKeys = new Set();
  const unique = [];

  for (const item of releases) {
    if (!item || !item.title) continue;
    const id = item.id || `ott-${(item.type || 'movie').toLowerCase()}-${normalizeKeyPart(item.title)}`;
    if (seenIds.has(id)) continue;

    const year = item.releaseDate ? item.releaseDate.slice(0, 4) : 'tba';
    const titleKey = `${normalizeKeyPart(item.title)}|${(item.type || 'Movie').toLowerCase()}|${year}`;
    if (seenTitleKeys.has(titleKey)) continue;

    seenIds.add(id);
    seenTitleKeys.add(titleKey);
    unique.push(item);
  }

  return unique;
}

export function matchesSearch(item, searchQuery = '') {
  const trimmed = searchQuery.trim().toLowerCase();
  if (!trimmed) return true;

  const haystack = [
    item.title,
    item.originalTitle,
    item.director,
    item.platformName,
    item.primaryLanguage,
    ...(item.audioLanguages || []),
    ...(item.cast || []),
    ...(item.genre || []),
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  return haystack.includes(trimmed);
}

export function matchesTab(item, activeTab = 'all') {
  if (!activeTab || activeTab === 'all') return true;
  if (activeTab === 'upcoming') {
    return item.timing !== 'last_month';
  }
  if (activeTab === 'next_day') {
    return item.timing === 'next_day';
  }
  if (activeTab === 'next_week') {
    return item.timing === 'next_week';
  }
  if (activeTab === 'upcoming_series') {
    return item.timing === 'upcoming_series' || item.type === 'Series';
  }
  if (activeTab === 'last_month') {
    return item.timing === 'last_month';
  }
  if (activeTab === 'daily_pick') {
    return Boolean(item.isDailyPick);
  }
  return true;
}

export function matchesLanguage(item, activeLanguage = 'all') {
  if (!activeLanguage || activeLanguage === 'all') return true;
  if (activeLanguage === 'Other') {
    const primaryIsOther = Boolean(item.primaryLanguage && !CORE_LANGUAGE_SET.has(item.primaryLanguage));
    const audioHasOther = (item.audioLanguages || []).some(lang => lang && !CORE_LANGUAGE_SET.has(lang));
    return primaryIsOther || audioHasOther;
  }
  if (item.primaryLanguage === activeLanguage) return true;
  return (item.audioLanguages || []).includes(activeLanguage);
}

export function matchesPlatform(item, activePlatform = 'all') {
  if (!activePlatform || activePlatform === 'all') return true;
  if (activePlatform === 'other') {
    return item.platform === 'other' || !KNOWN_PLATFORM_IDS.has(item.platform);
  }
  return item.platform === activePlatform;
}

export function matchesGenre(item, activeGenre = 'all') {
  if (!activeGenre || activeGenre === 'all') return true;
  const target = normalizeGenreLabel(activeGenre).toLowerCase();
  return (item.genre || []).some((g) => {
    const norm = normalizeGenreLabel(g).toLowerCase();
    return norm === target || norm.includes(target) || target.includes(norm);
  });
}

export function matchesDateScope(item, activeDateScope = 'all', todayIST = getTodayISTString()) {
  if (!activeDateScope || activeDateScope === 'all') return true;
  const relDate = item.releaseDate || '';
  const isTBA = item.isDateConfirmed === false || !relDate || item.availabilityStatus === 'upcoming_tba';

  if (activeDateScope === 'confirmed') return !isTBA;
  if (activeDateScope === 'tba') return isTBA;
  if (isTBA) return false;

  if (activeDateScope === 'today') return relDate === todayIST;
  if (activeDateScope === 'next_7_days') {
    const maxDate = addDaysIST(todayIST, 7);
    return relDate >= todayIST && relDate <= maxDate;
  }
  if (activeDateScope === 'last_30_days') {
    const minDate = addDaysIST(todayIST, -30);
    return relDate >= minDate && relDate <= todayIST;
  }
  return true;
}

export function sortReleases(list, sortBy = 'newest', todayIST = getTodayISTString()) {
  return [...list].sort((a, b) => {
    const dateA = a.releaseDate || '';
    const dateB = b.releaseDate || '';
    const aIsTBA = a.isDateConfirmed === false || !dateA;
    const bIsTBA = b.isDateConfirmed === false || !dateB;

    if (sortBy === 'newest') {
      if (aIsTBA !== bIsTBA) return aIsTBA ? 1 : -1;
      const aIsUpcoming = !aIsTBA && dateA > todayIST;
      const bIsUpcoming = !bIsTBA && dateB > todayIST;
      if (aIsUpcoming !== bIsUpcoming) return aIsUpcoming ? 1 : -1;
      const dateCmp = aIsUpcoming
        ? dateA.localeCompare(dateB)
        : dateB.localeCompare(dateA);
      if (dateCmp !== 0) return dateCmp;
      return (b.imdbRating || 0) - (a.imdbRating || 0);
    }

    if (sortBy === 'soonest') {
      if (aIsTBA !== bIsTBA) return aIsTBA ? 1 : -1;
      const dateCmp = dateA.localeCompare(dateB);
      return dateCmp !== 0 ? dateCmp : (b.imdbRating || 0) - (a.imdbRating || 0);
    }

    if (sortBy === 'rating') {
      const rDiff = (b.imdbRating || 0) - (a.imdbRating || 0);
      if (rDiff !== 0) return rDiff;
      return dateB.localeCompare(dateA);
    }

    // Smart timeline: next_day -> next_week -> upcoming_series -> tba -> last_month
    const order = { next_day: 0, next_week: 1, upcoming_series: 2, tba: 3, last_month: 4 };
    const diffOrder = (order[a.timing] ?? 5) - (order[b.timing] ?? 5);
    if (diffOrder !== 0) return diffOrder;
    if (aIsTBA !== bIsTBA) return aIsTBA ? 1 : -1;
    if (a.timing !== 'last_month') {
      return dateA.localeCompare(dateB);
    }
    return dateB.localeCompare(dateA);
  });
}

/**
 * Centralized faceted filtering and counting engine.
 * Every filter group's counts are derived from the unique dataset matching all OTHER active filters,
 * while matchingReleases applies every active filter before pagination.
 */
export function filterAndCountReleases(releases = [], filters = {}, now = new Date()) {
  const {
    activeTab = 'upcoming',
    activeLanguage = 'all',
    activePlatform = 'all',
    activeGenre = 'all',
    activeDateScope = 'all',
    searchQuery = '',
    sortBy = 'newest',
  } = filters;

  const todayIST = getTodayISTString(now);
  const uniqueReleases = deduplicateReleases(releases);

  const applyExcept = (omit) =>
    uniqueReleases.filter((item) => {
      if (omit !== 'search' && !matchesSearch(item, searchQuery)) return false;
      if (omit !== 'tab' && !matchesTab(item, activeTab)) return false;
      if (omit !== 'language' && !matchesLanguage(item, activeLanguage)) return false;
      if (omit !== 'platform' && !matchesPlatform(item, activePlatform)) return false;
      if (omit !== 'genre' && !matchesGenre(item, activeGenre)) return false;
      if (omit !== 'date' && !matchesDateScope(item, activeDateScope, todayIST)) return false;
      return true;
    });

  // 1. Tab counts: reflect current search, language, platform, genre & date filters
  const poolForTabs = applyExcept('tab');
  const tabCounts = {
    upcoming: poolForTabs.filter(item => matchesTab(item, 'upcoming')).length,
    all: poolForTabs.length,
    next_day: poolForTabs.filter(item => matchesTab(item, 'next_day')).length,
    next_week: poolForTabs.filter(item => matchesTab(item, 'next_week')).length,
    upcoming_series: poolForTabs.filter(item => matchesTab(item, 'upcoming_series')).length,
    last_month: poolForTabs.filter(item => matchesTab(item, 'last_month')).length,
    daily_pick: poolForTabs.filter(item => matchesTab(item, 'daily_pick')).length,
  };

  // 2. Language counts: reflect activeTab, platform, genre, date & search filters
  const poolForLanguages = applyExcept('language');
  const languageCounts = {};
  for (const lang of LANGUAGES) {
    languageCounts[lang.id] =
      lang.id === 'all'
        ? poolForLanguages.length
        : poolForLanguages.filter(item => matchesLanguage(item, lang.id)).length;
  }

  // 3. Platform counts: reflect activeTab, language, genre, date & search filters
  const poolForPlatforms = applyExcept('platform');
  const platformCounts = {};
  for (const plat of PLATFORMS) {
    platformCounts[plat.id] =
      plat.id === 'all'
        ? poolForPlatforms.length
        : poolForPlatforms.filter(item => matchesPlatform(item, plat.id)).length;
  }

  // 4. Genre counts & ordered available genre pills: reflect activeTab, language, platform, date & search filters
  const poolForGenres = applyExcept('genre');
  const genreCounter = new Map();
  for (const item of poolForGenres) {
    const seenInItem = new Set();
    for (const rawG of item.genre || []) {
      const label = normalizeGenreLabel(rawG);
      if (!label || seenInItem.has(label.toLowerCase())) continue;
      seenInItem.add(label.toLowerCase());
      genreCounter.set(label, (genreCounter.get(label) || 0) + 1);
    }
  }

  const genreCounts = { all: poolForGenres.length };
  const availableGenres = Array.from(genreCounter.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([name, count]) => {
      genreCounts[name] = count;
      return { id: name, label: name, count };
    });

  // Preserve activeGenre pill with 0 count if other filters narrowed it out
  if (activeGenre !== 'all' && !(activeGenre in genreCounts)) {
    genreCounts[activeGenre] = 0;
    availableGenres.unshift({ id: activeGenre, label: activeGenre, count: 0 });
  }

  // 5. Final matching dataset across ALL active filters
  const filteredAll = applyExcept(null);
  const matchingReleases = sortReleases(filteredAll, sortBy, todayIST);

  return {
    uniqueReleases,
    matchingReleases,
    tabCounts,
    languageCounts,
    platformCounts,
    genreCounts,
    availableGenres,
  };
}

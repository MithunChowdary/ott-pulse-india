import React, { useState, useEffect, useMemo } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSpotlight } from './components/HeroSpotlight';
import { ViewTabs } from './components/ViewTabs';
import { LanguageFilter } from './components/LanguageFilter';
import { PlatformFilter } from './components/PlatformFilter';
import { ReleaseCard } from './components/ReleaseCard';
import { ReleaseModal } from './components/ReleaseModal';
import { DailyMoodPicker } from './components/DailyMoodPicker';
import { WatchlistDrawer } from './components/WatchlistDrawer';
import { Footer } from './components/Footer';
import { 
  Search, 
  CheckCircle,
  Radio,
  Clock,
  ArrowUpDown
} from 'lucide-react';

export function App() {
  const [isDark, setIsDark] = useState(() => {
    try {
      return localStorage.getItem('ott_theme_mode') === 'dark';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
      localStorage.setItem('ott_theme_mode', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('ott_theme_mode', 'light');
    }
  }, [isDark]);

  // Daily Static Snapshot State (1 scrape/day via GitHub Actions -> static CDN JSON)
  const [releases, setReleases] = useState([]);
  const [meta, setMeta] = useState({ updatedAt: null, sources: [] });
  const [isLoading, setIsLoading] = useState(true);

  const [activeTab, setActiveTab] = useState('all');
  const [activeLanguage, setActiveLanguage] = useState('all');
  const [activePlatform, setActivePlatform] = useState('all');
  const [sortBy, setSortBy] = useState('timeline');
  const [searchQuery, setSearchQuery] = useState('');

  const [selectedRelease, setSelectedRelease] = useState(null);
  const [trailerRelease, setTrailerRelease] = useState(null);
  const [isWatchlistOpen, setIsWatchlistOpen] = useState(false);
  const [showDailyPickerSection, setShowDailyPickerSection] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  const [watchlist, setWatchlist] = useState(() => {
    try {
      localStorage.removeItem('ott_watchlist_india_v2');
      const saved = localStorage.getItem('ott_watchlist_india_v3');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('ott_watchlist_india_v3', JSON.stringify(watchlist));
    } catch {}
  }, [watchlist]);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3200);
  };

  useEffect(() => {
    let mounted = true;

    function recomputeClientTiming(item) {
      if (!item.releaseDate || !/^\d{4}-\d{2}-\d{2}$/.test(item.releaseDate)) return item;
      const nowStr = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
      const todayIST = new Date(`${nowStr}T00:00:00+05:30`);
      const target = new Date(`${item.releaseDate}T00:00:00+05:30`);
      const diffDays = Math.round((target.getTime() - todayIST.getTime()) / (1000 * 60 * 60 * 24));
      const formattedDate = target.toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' });
      const shortDate = target.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });

      if (diffDays === 0) {
        return { ...item, timing: 'next_day', releaseDateFormatted: `Today (${shortDate})`, statusBadge: 'Releasing Today' };
      }
      if (diffDays === 1) {
        return { ...item, timing: 'next_day', releaseDateFormatted: `In 1 Day (${shortDate})`, statusBadge: 'Drops in 1 Day' };
      }
      if (diffDays > 1 && diffDays <= 3) {
        return { ...item, timing: 'next_day', releaseDateFormatted: `In ${diffDays} Days (${shortDate})`, statusBadge: `Drops in ${diffDays} Days` };
      }
      if (diffDays >= 4 && diffDays <= 21) {
        return { ...item, timing: 'next_week', releaseDateFormatted: formattedDate, statusBadge: diffDays <= 7 ? 'Releasing Next Week' : 'Coming Soon' };
      }
      if (diffDays > 21) {
        return { ...item, timing: item.type === 'Series' ? 'upcoming_series' : 'next_week', releaseDateFormatted: formattedDate, statusBadge: item.type === 'Series' ? 'Upcoming Series' : 'Upcoming Release' };
      }
      const daysAgo = Math.abs(diffDays);
      if (daysAgo <= 7) {
        return { ...item, timing: 'last_month', releaseDateFormatted: `Just Out (${shortDate})`, statusBadge: 'New This Week' };
      }
      return { ...item, timing: 'last_month', releaseDateFormatted: formattedDate, statusBadge: 'Streaming Now' };
    }

    async function loadDailyReleases() {
      const RAW_GITHUB_URL = 'https://raw.githubusercontent.com/MithunChowdary/ott-pulse-india/main/public/live-releases.json';
      try {
        // Fetch both GitHub raw CDN (updates automatically without redeploying!) and local static fallback
        const results = await Promise.allSettled([
          fetch(RAW_GITHUB_URL).then(r => (r.ok ? r.json() : null)),
          fetch('/live-releases.json', { cache: 'no-cache' }).then(r => (r.ok ? r.json() : null))
        ]);

        const candidates = results
          .filter(r => r.status === 'fulfilled' && r.value && Array.isArray(r.value.releases))
          .map(r => r.value);

        // Pick whichever snapshot has the newest updatedAt timestamp
        candidates.sort((a, b) => new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0));
        const data = candidates[0];

        if (mounted && data && Array.isArray(data.releases)) {
          const freshReleases = data.releases.map(recomputeClientTiming);
          const validIds = new Set(freshReleases.map(r => r.id));
          setReleases(freshReleases);
          setMeta({
            updatedAt: data.updatedAt,
            sources: data.sources || ['123telugu', 'OTTAlert', 'JustWatch India', 'IMDb']
          });
          setWatchlist((prev) => prev.filter(id => validIds.has(id)));
        }
      } catch (err) {
        console.error('Failed to load daily releases snapshot:', err);
      } finally {
        if (mounted) setIsLoading(false);
      }
    }
    loadDailyReleases();
    return () => { mounted = false; };
  }, []);

  const toggleWatchlist = (id) => {
    setWatchlist((prev) => {
      const exists = prev.includes(id);
      if (exists) {
        showToast('Removed from Saved');
        return prev.filter(item => item !== id);
      } else {
        showToast('Saved to Watchlist!');
        return [...prev, id];
      }
    });
  };

  const featuredReleases = useMemo(() => {
    if (!releases.length) return [];
    const spotlights = releases.filter(r => r.isMustWatch);
    return (spotlights.length ? spotlights : releases).slice(0, 6);
  }, [releases]);

  const filteredReleases = useMemo(() => {
    const filtered = releases.filter((item) => {
      if (searchQuery.trim() !== '') {
        const query = searchQuery.toLowerCase();
        const matchesTitle = item.title.toLowerCase().includes(query);
        const matchesCast = (item.cast || []).some(c => c.toLowerCase().includes(query));
        const matchesDirector = (item.director || '').toLowerCase().includes(query);
        const matchesGenre = (item.genre || []).some(g => g.toLowerCase().includes(query));
        const matchesPlatform = (item.platformName || '').toLowerCase().includes(query);
        if (!matchesTitle && !matchesCast && !matchesDirector && !matchesGenre && !matchesPlatform) {
          return false;
        }
      }

      if (activeTab === 'next_day') {
        if (item.timing !== 'next_day') return false;
      } else if (activeTab === 'next_week') {
        if (item.timing !== 'next_week') return false;
      } else if (activeTab === 'upcoming_series') {
        if (item.timing !== 'upcoming_series' && item.type !== 'Series') return false;
      } else if (activeTab === 'last_month') {
        if (item.timing !== 'last_month') return false;
      } else if (activeTab === 'daily_pick') {
        if (!item.isDailyPick) return false;
      }

      if (activeLanguage !== 'all') {
        const matchesPrimary = item.primaryLanguage === activeLanguage;
        const matchesDubbed = (item.audioLanguages || []).includes(activeLanguage);
        if (!matchesPrimary && !matchesDubbed) return false;
      }

      if (activePlatform !== 'all') {
        if (item.platform !== activePlatform) return false;
      }

      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'newest') {
        return (b.releaseDate || '').localeCompare(a.releaseDate || '');
      }
      if (sortBy === 'soonest') {
        return (a.releaseDate || '').localeCompare(b.releaseDate || '');
      }
      if (sortBy === 'rating') {
        return (b.imdbRating || 0) - (a.imdbRating || 0);
      }
      // Smart Timeline: Upcoming (next_day -> next_week -> upcoming_series) soonest first, then Recent newest first
      const order = { next_day: 0, next_week: 1, upcoming_series: 2, last_month: 3 };
      const diffOrder = (order[a.timing] ?? 4) - (order[b.timing] ?? 4);
      if (diffOrder !== 0) return diffOrder;
      if (a.timing !== 'last_month') {
        return (a.releaseDate || '').localeCompare(b.releaseDate || '');
      }
      return (b.releaseDate || '').localeCompare(a.releaseDate || '');
    });
  }, [releases, activeTab, activeLanguage, activePlatform, searchQuery, sortBy]);

  const savedWatchlistCount = useMemo(() => {
    const validIds = new Set(releases.map(r => r.id));
    return watchlist.filter(id => validIds.has(id)).length;
  }, [releases, watchlist]);

  const counts = useMemo(() => ({
    all: releases.length,
    next_day: releases.filter(r => r.timing === 'next_day').length,
    next_week: releases.filter(r => r.timing === 'next_week').length,
    upcoming_series: releases.filter(r => r.timing === 'upcoming_series' || r.type === 'Series').length,
    last_month: releases.filter(r => r.timing === 'last_month').length,
    daily_pick: releases.filter(r => r.isDailyPick).length,
  }), [releases]);

  const getLanguageCount = (langId) => {
    if (langId === 'all') return releases.length;
    return releases.filter(r => r.primaryLanguage === langId || (r.audioLanguages || []).includes(langId)).length;
  };

  const getPlatformCount = (platformId) => {
    if (platformId === 'all') return releases.length;
    return releases.filter(r => r.platform === platformId).length;
  };

  const formattedSyncDate = meta.updatedAt
    ? new Date(meta.updatedAt).toLocaleDateString('en-IN', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      })
    : 'Today';

  return (
    <div className="min-h-screen bg-paper-50 dark:bg-obsidian-950 bg-editorial-grid text-ink-900 dark:text-paper-50 flex flex-col font-sans transition-colors duration-300">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 px-5 py-3 rounded-full bg-ink-950 dark:bg-saffron-500 text-white font-bold text-xs sm:text-sm shadow-xl flex items-center gap-2 animate-bounce">
          <CheckCircle className="w-4 h-4 text-peacock-400 dark:text-white" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Navbar */}
      <Navbar
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        watchlistCount={savedWatchlistCount}
        onOpenWatchlist={() => setIsWatchlistOpen(true)}
        isDark={isDark}
        onToggleTheme={() => setIsDark(prev => !prev)}
        onOpenDailySuggestion={() => {
          setShowDailyPickerSection(true);
          setTimeout(() => {
            const el = document.getElementById('daily-suggestion-section');
            if (el) el.scrollIntoView({ behavior: 'smooth' });
          }, 50);
        }}
      />

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        
        {/* Daily Edition Info Bar (Read-only, zero user-triggered scraping) */}
        <div className="mb-6 px-4 py-2.5 rounded-full bg-white dark:bg-obsidian-900 border border-paper-200 dark:border-obsidian-800 flex flex-wrap items-center justify-between gap-2 text-xs shadow-sm">
          <div className="flex items-center gap-2">
            <Radio className="w-4 h-4 text-peacock-600 dark:text-peacock-400 animate-pulse shrink-0" />
            <span className="font-mono text-[11px] sm:text-xs text-ink-700 dark:text-paper-200">
              <strong className="text-peacock-600 dark:text-peacock-400">DAILY EDITION</strong>
              {releases.length > 0 && ` • ${releases.length} verified titles • Updated ${formattedSyncDate}`}
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] font-mono text-ink-500 dark:text-paper-300">
            <Clock className="w-3.5 h-3.5 text-saffron-500" />
            <span>Auto-syncs once daily at 10:00 AM IST</span>
          </div>
        </div>

        {/* Loading Skeleton */}
        {isLoading ? (
          <div className="space-y-6">
            <div className="h-[420px] rounded-[2rem] bg-paper-200/70 dark:bg-obsidian-900 animate-pulse" />
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="aspect-[2/3] rounded-2xl bg-paper-200/70 dark:bg-obsidian-900 animate-pulse" />
              ))}
            </div>
          </div>
        ) : (
          <>
            {/* Editorial Split Hero */}
            {!searchQuery && featuredReleases.length > 0 && (
              <HeroSpotlight
                featuredReleases={featuredReleases}
                onOpenTrailer={(rel) => setTrailerRelease(rel)}
                onSelectRelease={(rel) => setSelectedRelease(rel)}
                watchlist={watchlist}
                toggleWatchlist={toggleWatchlist}
              />
            )}

            {/* Tonight's Watch Roulette */}
            <div id="daily-suggestion-section">
              {(activeTab === 'daily_pick' || showDailyPickerSection) && releases.length > 0 && (
                <DailyMoodPicker
                  releases={releases}
                  onSelectRelease={(rel) => setSelectedRelease(rel)}
                  onOpenTrailer={(rel) => setTrailerRelease(rel)}
                  watchlist={watchlist}
                  onToggleWatchlist={toggleWatchlist}
                />
              )}
            </div>

            {/* Timeline Tabs */}
            <ViewTabs
              activeTab={activeTab}
              setActiveTab={(tab) => {
                setActiveTab(tab);
                if (tab === 'daily_pick') {
                  setShowDailyPickerSection(true);
                }
              }}
              counts={counts}
            />

            {/* Language Filter */}
            <LanguageFilter
              activeLanguage={activeLanguage}
              setActiveLanguage={setActiveLanguage}
              getLanguageCount={getLanguageCount}
            />

            {/* Platform Filter */}
            <PlatformFilter
              activePlatform={activePlatform}
              setActivePlatform={setActivePlatform}
              getPlatformCount={getPlatformCount}
            />

            {/* Section Header */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6 pt-4 border-t border-paper-200 dark:border-obsidian-800">
              <div className="flex items-baseline gap-3">
                <h2 className="font-display font-black text-2xl sm:text-3xl text-ink-950 dark:text-paper-50">
                  {activeTab === 'all' && 'All Live OTT Releases'}
                  {activeTab === 'next_day' && 'Dropping Next Day / Soon'}
                  {activeTab === 'next_week' && 'Coming Next Week'}
                  {activeTab === 'upcoming_series' && 'Upcoming & New Web Series'}
                  {activeTab === 'last_month' && 'Recent & Last Month Hits'}
                  {activeTab === 'daily_pick' && 'Daily Curated Suggestions'}
                </h2>
                <span className="font-mono px-2.5 py-0.5 rounded-full text-xs font-bold bg-saffron-500/15 text-saffron-600 dark:text-saffron-400">
                  {filteredReleases.length}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-ink-500 dark:text-paper-300">
                <span>{activeLanguage === 'all' ? 'All Languages' : activeLanguage}</span>
                <span>/</span>
                <span>{activePlatform === 'all' ? 'All OTTs' : activePlatform.toUpperCase()}</span>
                <div className="inline-flex items-center gap-1.5 pl-2 border-l border-paper-200 dark:border-obsidian-800">
                  <ArrowUpDown className="w-3.5 h-3.5 text-saffron-500" />
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    aria-label="Sort releases"
                    className="bg-white dark:bg-obsidian-900 border border-paper-200 dark:border-obsidian-800 rounded-full px-3 py-1 text-xs font-bold text-ink-900 dark:text-paper-100 focus:outline-none focus:border-saffron-500 cursor-pointer"
                  >
                    <option value="timeline">Smart Timeline</option>
                    <option value="newest">Date: Latest First</option>
                    <option value="soonest">Date: Oldest / Soonest</option>
                    <option value="rating">Highest IMDb</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Grid */}
            {filteredReleases.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
                {filteredReleases.map((release) => (
                  <ReleaseCard
                    key={release.id}
                    release={release}
                    onSelect={(rel) => setSelectedRelease(rel)}
                    onOpenTrailer={(rel) => setTrailerRelease(rel)}
                    isBookmarked={watchlist.includes(release.id)}
                    onToggleWatchlist={toggleWatchlist}
                  />
                ))}
              </div>
            ) : (
              <div className="py-16 text-center rounded-[2rem] bg-white dark:bg-obsidian-900 border border-paper-200 dark:border-obsidian-800 p-8 space-y-4">
                <div className="w-16 h-16 mx-auto rounded-full bg-paper-100 dark:bg-obsidian-800 flex items-center justify-center text-ink-400">
                  <Search className="w-8 h-8" />
                </div>
                <h3 className="font-display font-bold text-xl text-ink-950 dark:text-paper-50">
                  No releases match these filters
                </h3>
                <p className="text-xs sm:text-sm text-ink-500 dark:text-paper-300 max-w-md mx-auto">
                  Try resetting your search or switching to All Languages / All Platforms.
                </p>
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setActiveLanguage('all');
                    setActivePlatform('all');
                    setActiveTab('all');
                  }}
                  className="px-6 py-2.5 rounded-full font-bold text-xs sm:text-sm bg-saffron-500 hover:bg-saffron-600 text-white shadow-md transition-all"
                >
                  Reset All Filters
                </button>
              </div>
            )}
          </>
        )}

      </main>

      {/* Footer */}
      <Footer
        onSelectLanguage={(lang) => {
          setActiveLanguage(lang);
          window.scrollTo({ top: 380, behavior: 'smooth' });
        }}
        onOpenDailySuggestion={() => {
          setShowDailyPickerSection(true);
          setTimeout(() => {
            const el = document.getElementById('daily-suggestion-section');
            if (el) el.scrollIntoView({ behavior: 'smooth' });
          }, 50);
        }}
      />

      {/* Detail Modal */}
      {selectedRelease && (
        <ReleaseModal
          release={selectedRelease}
          onClose={() => setSelectedRelease(null)}
          isBookmarked={watchlist.includes(selectedRelease.id)}
          onToggleWatchlist={toggleWatchlist}
          autoPlayTrailer={false}
        />
      )}

      {/* Trailer Modal */}
      {trailerRelease && (
        <ReleaseModal
          release={trailerRelease}
          onClose={() => setTrailerRelease(null)}
          isBookmarked={watchlist.includes(trailerRelease.id)}
          onToggleWatchlist={toggleWatchlist}
          autoPlayTrailer={true}
        />
      )}

      {/* Watchlist Drawer */}
      <WatchlistDrawer
        isOpen={isWatchlistOpen}
        onClose={() => setIsWatchlistOpen(false)}
        watchlistIds={watchlist}
        allReleases={releases}
        onRemove={toggleWatchlist}
        onSelectRelease={(rel) => setSelectedRelease(rel)}
        onOpenTrailer={(rel) => setTrailerRelease(rel)}
      />

    </div>
  );
}
export default App;

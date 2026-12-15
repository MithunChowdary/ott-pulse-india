import React, { useState, useEffect, useMemo } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSpotlight } from './components/HeroSpotlight';
import { VisitorWidget } from './components/VisitorWidget';
import { ViewTabs } from './components/ViewTabs';
import { LanguageFilter } from './components/LanguageFilter';
import { PlatformFilter } from './components/PlatformFilter';
import { GenreFilter } from './components/GenreFilter';
import { ReleaseCard } from './components/ReleaseCard';
import { ReleaseModal } from './components/ReleaseModal';
import { DailyMoodPicker } from './components/DailyMoodPicker';
import { WatchlistDrawer } from './components/WatchlistDrawer';
import { Footer } from './components/Footer';
import { DATE_SCOPES } from './data/releasesData';
import { filterAndCountReleases } from './utils/filterReleases';
import { 
  Search, 
  CheckCircle,
  Clock,
  ArrowUpDown,
  Calendar,
  ChevronLeft,
  ChevronRight,
  RotateCcw
} from 'lucide-react';

const PAGE_SIZE = 24;

export function App() {
  // Daily Static Snapshot State
  const [releases, setReleases] = useState([]);
  const [meta, setMeta] = useState({ updatedAt: null, sources: [] });
  const [isLoading, setIsLoading] = useState(true);

  const [activeTab, setActiveTab] = useState('upcoming');
  const [activeLanguage, setActiveLanguage] = useState('all');
  const [activePlatform, setActivePlatform] = useState('all');
  const [activeGenre, setActiveGenre] = useState('all');
  const [activeDateScope, setActiveDateScope] = useState('all');
  // Automatically set Latest First by default
  const [sortBy, setSortBy] = useState('newest');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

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
    setTimeout(() => setToastMessage(null), 3000);
  };

  useEffect(() => {
    let mounted = true;

    function recomputeClientTiming(item) {
      if (item.isDateConfirmed === false || !item.releaseDate || !/^\d{4}-\d{2}-\d{2}$/.test(item.releaseDate)) {
        return {
          ...item,
          timing: item.timing || 'tba',
          releaseDateFormatted: item.releaseDateFormatted || 'TBA',
          statusBadge: item.statusBadge || 'Date TBA',
        };
      }
      const nowStr = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
      const todayIST = new Date(`${nowStr}T00:00:00+05:30`);
      const target = new Date(`${item.releaseDate}T00:00:00+05:30`);
      const diffDays = Math.round((target.getTime() - todayIST.getTime()) / (1000 * 60 * 60 * 24));
      const formattedDate = target.toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', month: 'short', day: 'numeric', year: 'numeric' });
      const shortDate = target.toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', month: 'short', day: 'numeric' });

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
        const results = await Promise.allSettled([
          fetch(RAW_GITHUB_URL).then(r => (r.ok ? r.json() : null)),
          fetch('/live-releases.json', { cache: 'no-cache' }).then(r => (r.ok ? r.json() : null))
        ]);

        const candidates = results
          .filter(r => r.status === 'fulfilled' && r.value && Array.isArray(r.value.releases))
          .map(r => r.value);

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
        showToast('Saved to Watchlist');
        return [...prev, id];
      }
    });
  };

  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab, activeLanguage, activePlatform, activeGenre, activeDateScope, searchQuery, sortBy]);

  const {
    uniqueReleases,
    matchingReleases: filteredReleases,
    tabCounts: counts,
    languageCounts,
    platformCounts,
    genreCounts,
    availableGenres,
  } = useMemo(() => {
    return filterAndCountReleases(releases, {
      activeTab,
      activeLanguage,
      activePlatform,
      activeGenre,
      activeDateScope,
      searchQuery,
      sortBy,
    });
  }, [releases, activeTab, activeLanguage, activePlatform, activeGenre, activeDateScope, searchQuery, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredReleases.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedReleases = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredReleases.slice(start, start + PAGE_SIZE);
  }, [filteredReleases, safePage]);

  const hasExtraFilters =
    activeLanguage !== 'all' ||
    activePlatform !== 'all' ||
    activeGenre !== 'all' ||
    activeDateScope !== 'all' ||
    searchQuery.trim() !== '';

  const resetAllFilters = (targetTab = 'all') => {
    setSearchQuery('');
    setActiveLanguage('all');
    setActivePlatform('all');
    setActiveGenre('all');
    setActiveDateScope('all');
    setActiveTab(targetTab);
    setCurrentPage(1);
  };

  const featuredReleases = useMemo(() => {
    if (!uniqueReleases.length) return [];
    const spotlights = uniqueReleases.filter(r => r.isMustWatch);
    return (spotlights.length ? spotlights : uniqueReleases).slice(0, 6);
  }, [uniqueReleases]);

  const savedWatchlistCount = useMemo(() => {
    const validIds = new Set(uniqueReleases.map(r => r.id));
    return watchlist.filter(id => validIds.has(id)).length;
  }, [uniqueReleases, watchlist]);

  const globalUpcomingCount = useMemo(() => {
    return uniqueReleases.filter(r => r.timing === 'next_day' || r.timing === 'next_week').length;
  }, [uniqueReleases]);

  const getLanguageCount = (langId) => languageCounts[langId] ?? 0;

  const getPlatformCount = (platformId) => platformCounts[platformId] ?? 0;

  const formattedSyncDate = meta.updatedAt
    ? new Date(meta.updatedAt).toLocaleDateString('en-IN', {
        timeZone: 'Asia/Kolkata',
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      })
    : 'Today';

  return (
    <div className="min-h-screen bg-mono-950 bg-mono-grid text-zinc-100 flex flex-col font-sans">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 px-5 py-3 rounded-full bg-white text-black font-bold text-xs sm:text-sm shadow-2xl flex items-center gap-2 animate-bounce">
          <CheckCircle className="w-4 h-4 text-emerald-600" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Navbar */}
      <Navbar
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        watchlistCount={savedWatchlistCount}
        onOpenWatchlist={() => setIsWatchlistOpen(true)}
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
        
        {/* Minimal Daily Edition Status Bar */}
        <div className="mb-6 px-4 py-2.5 rounded-full bg-mono-900 border border-mono-700/80 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2.5 w-2.5 shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400" />
            </span>
            <span className="font-mono text-[11px] sm:text-xs text-zinc-300">
              <strong className="text-white">DAILY EDITION</strong>
              {uniqueReleases.length > 0 && ` • ${uniqueReleases.length} live titles • Updated ${formattedSyncDate}`}
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] font-mono text-zinc-500">
            <Clock className="w-3.5 h-3.5" />
            <span>Auto-syncs daily</span>
          </div>
        </div>

        {/* Loading Skeleton */}
        {isLoading ? (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-8 h-[400px] rounded-2xl bg-mono-900 animate-pulse" />
              <div className="lg:col-span-4 h-[400px] rounded-2xl bg-mono-900 animate-pulse" />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="aspect-[2/3] rounded-2xl bg-mono-900 animate-pulse" />
              ))}
            </div>
          </div>
        ) : (
          <>
            {/* Top Row: Spotlight Hero (Left) + Total Visitors Analytics Card (Right) */}
            {!searchQuery && featuredReleases.length > 0 && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch mb-8">
                <div className="lg:col-span-8">
                  <HeroSpotlight
                    featuredReleases={featuredReleases}
                    onOpenTrailer={(rel) => setTrailerRelease(rel)}
                    onSelectRelease={(rel) => setSelectedRelease(rel)}
                    watchlist={watchlist}
                    toggleWatchlist={toggleWatchlist}
                  />
                </div>
                <div className="lg:col-span-4">
                  <VisitorWidget
                    totalReleases={uniqueReleases.length}
                    upcomingCount={globalUpcomingCount}
                  />
                </div>
              </div>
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

            {/* Genre Filter */}
            <GenreFilter
              activeGenre={activeGenre}
              setActiveGenre={setActiveGenre}
              availableGenres={availableGenres}
              totalCount={genreCounts.all ?? filteredReleases.length}
            />

            {/* Section Header */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6 pt-4 border-t border-mono-800">
              <div className="flex items-baseline gap-3">
                <h2 className="font-display font-bold text-2xl sm:text-3xl text-white">
                  {activeTab === 'upcoming' && "Upcoming & Today's OTT Releases"}
                  {activeTab === 'all' && 'All Live OTT Releases'}
                  {activeTab === 'next_day' && 'Dropping Next Day / Soon'}
                  {activeTab === 'next_week' && 'Coming Next Week'}
                  {activeTab === 'upcoming_series' && 'Upcoming & New Web Series'}
                  {activeTab === 'last_month' && 'New Releases'}
                  {activeTab === 'daily_pick' && 'Daily Curated Suggestions'}
                </h2>
                <span className="font-mono px-2.5 py-0.5 rounded-full text-xs font-bold bg-mono-900 border border-mono-700 text-zinc-200">
                  {filteredReleases.length}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 text-xs font-mono text-zinc-500">
                {hasExtraFilters && (
                  <button
                    type="button"
                    onClick={() => resetAllFilters(activeTab)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-mono-900 hover:bg-mono-800 border border-mono-700 text-zinc-200 transition-all"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Clear filters</span>
                  </button>
                )}

                <div className="inline-flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-zinc-400" />
                  <select
                    value={activeDateScope}
                    onChange={(e) => setActiveDateScope(e.target.value)}
                    aria-label="Filter by release date"
                    className="bg-mono-900 border border-mono-700 rounded-full px-3 py-1 text-xs font-semibold text-white focus:outline-none focus:border-white cursor-pointer"
                  >
                    {DATE_SCOPES.map((ds) => (
                      <option key={ds.id} value={ds.id}>{ds.label}</option>
                    ))}
                  </select>
                </div>

                <div className="inline-flex items-center gap-1.5 pl-2 border-l border-mono-800">
                  <ArrowUpDown className="w-3.5 h-3.5 text-zinc-400" />
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    aria-label="Sort releases"
                    className="bg-mono-900 border border-mono-700 rounded-full px-3 py-1 text-xs font-semibold text-white focus:outline-none focus:border-white cursor-pointer"
                  >
                    <option value="newest">Released: Latest First</option>
                    <option value="timeline">Smart Timeline (Upcoming First)</option>
                    <option value="soonest">Date: Oldest / Ascending</option>
                    <option value="rating">Highest IMDb</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Releases Grid */}
            {filteredReleases.length > 0 ? (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
                  {paginatedReleases.map((release) => (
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

                {totalPages > 1 && (
                  <div className="mt-8 pt-6 border-t border-mono-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono">
                    <span className="text-zinc-400">
                      Showing {(safePage - 1) * PAGE_SIZE + 1}–{Math.min(safePage * PAGE_SIZE, filteredReleases.length)} of {filteredReleases.length} matching titles
                    </span>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={safePage <= 1}
                        onClick={() => {
                          setCurrentPage(p => Math.max(1, p - 1));
                          window.scrollTo({ top: 380, behavior: 'smooth' });
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-mono-900 border border-mono-700 text-white disabled:opacity-40 hover:border-white/50 transition-all"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                        <span>Prev</span>
                      </button>

                      {Array.from({ length: totalPages }, (_, idx) => idx + 1)
                        .filter(p => p === 1 || p === totalPages || Math.abs(p - safePage) <= 1)
                        .reduce((acc, p, idx, arr) => {
                          if (idx > 0 && p - arr[idx - 1] > 1) acc.push('...');
                          acc.push(p);
                          return acc;
                        }, [])
                        .map((item, idx) =>
                          item === '...' ? (
                            <span key={`ellipsis-${idx}`} className="px-2 text-zinc-500">...</span>
                          ) : (
                            <button
                              type="button"
                              key={item}
                              onClick={() => {
                                setCurrentPage(item);
                                window.scrollTo({ top: 380, behavior: 'smooth' });
                              }}
                              className={`w-8 h-8 rounded-full font-bold transition-all border ${
                                safePage === item
                                  ? 'bg-white text-black border-white'
                                  : 'bg-mono-900 text-zinc-300 border-mono-700 hover:border-white/50'
                              }`}
                            >
                              {item}
                            </button>
                          )
                        )}

                      <button
                        type="button"
                        disabled={safePage >= totalPages}
                        onClick={() => {
                          setCurrentPage(p => Math.min(totalPages, p + 1));
                          window.scrollTo({ top: 380, behavior: 'smooth' });
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-mono-900 border border-mono-700 text-white disabled:opacity-40 hover:border-white/50 transition-all"
                      >
                        <span>Next</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="py-16 text-center rounded-2xl bg-mono-900 border border-mono-800 p-8 space-y-4">
                <div className="w-16 h-16 mx-auto rounded-full bg-mono-950 border border-mono-800 flex items-center justify-center text-zinc-500">
                  <Search className="w-8 h-8" />
                </div>
                <h3 className="font-display font-bold text-xl text-white">
                  No releases match these filters
                </h3>
                <p className="text-xs sm:text-sm text-zinc-400 max-w-md mx-auto">
                  Try resetting your search or switching to All Languages / All Platforms.
                </p>
                <button
                  type="button"
                  onClick={() => resetAllFilters('all')}
                  className="px-6 py-2.5 rounded-full font-bold text-xs sm:text-sm bg-white hover:bg-zinc-200 text-black transition-all"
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
        allReleases={uniqueReleases}
        onRemove={toggleWatchlist}
        onSelectRelease={(rel) => setSelectedRelease(rel)}
        onOpenTrailer={(rel) => setTrailerRelease(rel)}
      />

    </div>
  );
}
export default App;

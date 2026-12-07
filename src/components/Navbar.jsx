import React, { useState } from 'react';
import { 
  Clapperboard, 
  Search, 
  Bookmark, 
  Sparkles, 
  X,
  Sun,
  Moon
} from 'lucide-react';

export function Navbar({ 
  searchQuery, 
  setSearchQuery, 
  watchlistCount, 
  onOpenWatchlist, 
  onOpenDailySuggestion,
  isDark,
  onToggleTheme
}) {
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full backdrop-blur-xl bg-paper-50/90 dark:bg-obsidian-950/90 border-b border-paper-200 dark:border-obsidian-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20 gap-3 sm:gap-5">
          
          {/* Editorial Brand Logo */}
          <a href="#" className="flex items-center gap-3 shrink-0 group">
            <div className="w-10 h-10 rounded-full bg-saffron-500 text-white flex items-center justify-center shadow-md shadow-saffron-500/25 group-hover:rotate-6 transition-transform">
              <Clapperboard className="w-5 h-5" />
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className="font-display font-black text-xl sm:text-2xl tracking-tight text-ink-950 dark:text-paper-50">
                  OTT <span className="italic text-saffron-500 font-bold">Pulse</span>
                </span>
                <span className="px-2 py-0.5 text-[10px] font-mono font-bold tracking-wider uppercase rounded-full bg-peacock-500/15 text-peacock-600 dark:text-peacock-400 border border-peacock-500/30 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-peacock-500 animate-pulse" />
                  IN
                </span>
              </div>
              <span className="text-[11px] text-ink-500 dark:text-paper-300 font-medium hidden sm:block">
                Telugu • Hindi • Tamil • Kannada • English
              </span>
            </div>
          </a>

          {/* Pill Search Bar */}
          <div className="flex-1 max-w-md hidden md:block">
            <div className={`relative transition-all duration-200 ${isSearchFocused ? 'scale-[1.01]' : ''}`}>
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-400" />
              <input
                type="text"
                placeholder="Search Panchayat S5, Scene, Jailer 2, actors..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setIsSearchFocused(true)}
                onBlur={() => setIsSearchFocused(false)}
                className="w-full pl-11 pr-10 py-2.5 bg-white dark:bg-obsidian-900 text-sm text-ink-900 dark:text-paper-50 placeholder-ink-400 rounded-full border border-paper-200 dark:border-obsidian-800 focus:outline-none focus:border-saffron-500 focus:ring-2 focus:ring-saffron-500/20 shadow-sm transition-all"
              />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-900 dark:hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-2">
            {/* Tonight's Pick */}
            <button
              onClick={onOpenDailySuggestion}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold bg-saffron-500 hover:bg-saffron-600 text-white shadow-md shadow-saffron-500/20 transition-all hover:-translate-y-0.5"
              title="What to watch tonight"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Tonight's Pick</span>
              <span className="sm:hidden">Pick</span>
            </button>

            {/* Watchlist */}
            <button
              onClick={onOpenWatchlist}
              className="relative px-3 py-2 rounded-full text-xs font-bold bg-ink-900 dark:bg-paper-100 text-paper-50 dark:text-ink-950 hover:opacity-90 transition-all flex items-center gap-1.5 shadow-sm"
              title="My Watchlist"
            >
              <Bookmark className="w-3.5 h-3.5 text-saffron-400 dark:text-saffron-500" />
              <span className="hidden sm:inline">Saved</span>
              {watchlistCount > 0 && (
                <span className="font-mono text-[10px] px-1.5 py-0.2 rounded-full bg-saffron-500 text-white">
                  {watchlistCount}
                </span>
              )}
            </button>

            {/* Theme Switcher */}
            <button
              onClick={onToggleTheme}
              className="p-2.5 rounded-full bg-white dark:bg-obsidian-900 text-ink-700 dark:text-paper-200 border border-paper-200 dark:border-obsidian-800 hover:border-saffron-500/50 transition-all shadow-sm"
              title={isDark ? 'Switch to Daylight Editorial Theme' : 'Switch to Midnight Theme'}
              aria-label="Toggle color theme"
            >
              {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-ink-700" />}
            </button>
          </div>
        </div>

        {/* Mobile Search */}
        <div className="pb-3 md:hidden">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-400" />
            <input
              type="text"
              placeholder="Search Telugu, Hindi, Tamil OTT releases..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-9 py-2 bg-white dark:bg-obsidian-900 text-sm text-ink-900 dark:text-paper-50 placeholder-ink-400 rounded-full border border-paper-200 dark:border-obsidian-800 focus:outline-none focus:border-saffron-500"
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

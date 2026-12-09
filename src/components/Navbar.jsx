import React, { useState } from 'react';
import { 
  Clapperboard, 
  Search, 
  Bookmark, 
  Sparkles, 
  Coffee,
  X
} from 'lucide-react';
import { BUY_ME_A_COFFEE_URL } from '../config/support';

export function Navbar({ 
  searchQuery, 
  setSearchQuery, 
  watchlistCount, 
  onOpenWatchlist, 
  onOpenDailySuggestion
}) {
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full backdrop-blur-xl bg-mono-950/90 border-b border-mono-700/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20 gap-3 sm:gap-5">
          
          {/* Monochrome Brand Logo */}
          <a href="#" className="flex items-center gap-3 shrink-0 group">
            <div className="w-9 h-9 rounded-xl bg-white text-black flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
              <Clapperboard className="w-4 h-4" />
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className="font-display font-bold text-xl tracking-tight text-white">
                  OTTPULSE
                </span>
                <span className="px-2 py-0.5 text-[10px] font-mono font-semibold tracking-wider uppercase rounded-full bg-mono-900 text-zinc-200 border border-mono-700 flex items-center gap-1.5">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
                  </span>
                  LIVE
                </span>
              </div>
              <span className="text-[11px] text-zinc-500 font-medium hidden sm:block">
                Telugu • Hindi • Tamil • Kannada • English
              </span>
            </div>
          </a>

          {/* Pill Search Bar */}
          <div className="flex-1 max-w-md hidden md:block">
            <div className={`relative transition-all duration-200 ${isSearchFocused ? 'scale-[1.01]' : ''}`}>
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
              <input
                type="text"
                placeholder="Search titles, actors, platforms..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setIsSearchFocused(true)}
                onBlur={() => setIsSearchFocused(false)}
                className="w-full pl-11 pr-10 py-2.5 bg-mono-900 text-sm text-white placeholder-zinc-500 rounded-full border border-mono-700 focus:outline-none focus:border-white/60 transition-all"
              />
              {searchQuery && (
                <button 
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-2">
            <a
              href={BUY_ME_A_COFFEE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-semibold bg-mono-900 hover:bg-mono-800 text-zinc-200 hover:text-white border border-mono-700 transition-all"
              title="Support OTT Pulse India"
            >
              <Coffee className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden lg:inline">Buy Me a Coffee</span>
              <span className="lg:hidden hidden sm:inline">Coffee</span>
            </a>

            <button
              type="button"
              onClick={onOpenDailySuggestion}
              className="flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold bg-white hover:bg-zinc-200 text-black transition-all"
              title="What to watch tonight"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Tonight's Pick</span>
              <span className="sm:hidden">Pick</span>
            </button>

            <button
              type="button"
              onClick={onOpenWatchlist}
              className="relative px-3.5 py-2 rounded-full text-xs font-bold bg-mono-900 hover:bg-mono-800 text-white border border-mono-700 transition-all flex items-center gap-1.5"
              title="My Saved Watchlist"
            >
              <Bookmark className="w-3.5 h-3.5 text-zinc-300" />
              <span className="hidden sm:inline">Saved</span>
              <span className="font-mono text-[10px] px-1.5 py-0.2 rounded-full bg-white text-black font-bold">
                {watchlistCount}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile Search */}
        <div className="pb-3 md:hidden">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
            <input
              type="text"
              placeholder="Search Telugu, Hindi, Tamil OTT..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-9 py-2 bg-mono-900 text-sm text-white placeholder-zinc-500 rounded-full border border-mono-700 focus:outline-none focus:border-white/60"
            />
            {searchQuery && (
              <button 
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400"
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

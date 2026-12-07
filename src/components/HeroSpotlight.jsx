import React, { useState, useEffect } from 'react';
import { 
  Play, 
  Bookmark, 
  BookmarkCheck, 
  Calendar, 
  Star, 
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  Flame,
  Volume2,
  ArrowUpRight
} from 'lucide-react';
import { getPlatformMeta } from '../data/platformsData';

export function HeroSpotlight({ 
  featuredReleases, 
  onOpenTrailer, 
  onSelectRelease,
  watchlist, 
  toggleWatchlist 
}) {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (!featuredReleases || featuredReleases.length === 0) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % featuredReleases.length);
    }, 8000);
    return () => clearInterval(interval);
  }, [featuredReleases]);

  if (!featuredReleases || featuredReleases.length === 0) return null;

  const current = featuredReleases[currentIndex] || featuredReleases[0];
  const platform = getPlatformMeta(current.platform);
  const isBookmarked = watchlist.includes(current.id);

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev === 0 ? featuredReleases.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % featuredReleases.length);
  };

  return (
    <section className="relative rounded-[2rem] bg-white dark:bg-obsidian-900 border border-paper-200 dark:border-obsidian-800 shadow-xl shadow-ink-950/5 dark:shadow-black/40 overflow-hidden mb-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
        
        {/* Left Editorial Column */}
        <div className="lg:col-span-7 p-6 sm:p-10 lg:p-12 flex flex-col justify-between gap-6 order-2 lg:order-1">
          <div className="space-y-4">
            {/* Editorial Tags */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-mono font-bold uppercase tracking-wider bg-saffron-500 text-white">
                <Flame className="w-3.5 h-3.5" /> Spotlight #{currentIndex + 1}
              </span>

              <span 
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold text-white shadow-sm"
                style={{ backgroundColor: platform.color === '#FFFFFF' ? '#18181B' : platform.color }}
              >
                {current.platformName}
              </span>

              <span className="px-3 py-1 rounded-full text-[11px] font-mono font-semibold bg-paper-100 dark:bg-obsidian-800 text-ink-700 dark:text-paper-200 border border-paper-200 dark:border-obsidian-800 flex items-center gap-1.5">
                <Calendar className="w-3 h-3 text-saffron-500" />
                {current.releaseDateFormatted}
              </span>
            </div>

            {/* Big Serif Headline */}
            <h1 className="font-display font-black text-3xl sm:text-5xl text-ink-950 dark:text-paper-50 tracking-tight leading-[1.08]">
              {current.title}
            </h1>

            {/* Specs Row */}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs font-mono text-ink-500 dark:text-paper-300">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-700 dark:text-amber-300 font-bold">
                <Star className="w-3.5 h-3.5 fill-current" />
                {current.imdbRating} IMDb
              </span>
              <span className="px-2 py-0.5 rounded bg-paper-100 dark:bg-obsidian-800 font-semibold text-ink-700 dark:text-paper-200">
                {current.primaryLanguage}
              </span>
              <span>•</span>
              <span>{current.type}</span>
              <span>•</span>
              <span>{current.duration}</span>
              <span>•</span>
              <span>{current.certification}</span>
            </div>

            {/* Synopsis */}
            <p className="text-sm sm:text-base text-ink-700 dark:text-paper-200/90 leading-relaxed line-clamp-3">
              {current.synopsis}
            </p>

            {/* Cast & Dubbed Audio */}
            <div className="space-y-1.5 pt-1 text-xs text-ink-500 dark:text-paper-300">
              {current.cast?.length > 0 && (
                <p>
                  <span className="font-bold text-ink-900 dark:text-paper-100">Starring: </span>
                  {current.cast.join(', ')}
                </p>
              )}
              <p className="flex items-center gap-1.5">
                <Volume2 className="w-3.5 h-3.5 text-peacock-600 dark:text-peacock-400 shrink-0" />
                <span>Audio: <strong className="text-ink-900 dark:text-paper-100">{current.audioLanguages.join(', ')}</strong></span>
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-paper-200 dark:border-obsidian-800">
            <button
              onClick={() => onOpenTrailer(current)}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full font-bold text-sm bg-saffron-500 hover:bg-saffron-600 text-white shadow-lg shadow-saffron-500/25 hover:-translate-y-0.5 transition-all"
            >
              <Play className="w-4 h-4 fill-white" />
              Watch Trailer
            </button>

            <button
              onClick={() => onSelectRelease(current)}
              className="inline-flex items-center gap-1.5 px-5 py-3 rounded-full font-bold text-sm bg-paper-100 dark:bg-obsidian-800 hover:bg-paper-200 dark:hover:bg-obsidian-850 text-ink-900 dark:text-paper-100 transition-all"
            >
              <span>Full Details</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => toggleWatchlist(current.id)}
              className={`inline-flex items-center gap-1.5 px-4 py-3 rounded-full font-semibold text-sm border transition-all ${
                isBookmarked
                  ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/40'
                  : 'bg-white dark:bg-obsidian-900 text-ink-700 dark:text-paper-200 border-paper-200 dark:border-obsidian-800 hover:border-saffron-500/50'
              }`}
            >
              {isBookmarked ? <BookmarkCheck className="w-4 h-4 fill-current" /> : <Bookmark className="w-4 h-4" />}
              <span>{isBookmarked ? 'Saved' : 'Save'}</span>
            </button>

            <a
              href={current.watchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="ml-auto hidden sm:inline-flex items-center gap-1 text-xs font-bold text-peacock-600 dark:text-peacock-400 hover:underline"
            >
              <span>Open {current.platformName}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Right Framed Poster Showcase */}
        <div className="lg:col-span-5 relative bg-ink-950 p-6 sm:p-8 flex flex-col items-center justify-center gap-5 order-1 lg:order-2 overflow-hidden">
          {/* Ambient Blurred Backdrop */}
          <img
            src={current.backdrop || current.poster}
            alt=""
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover opacity-35 blur-2xl scale-125 pointer-events-none"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink-950/90 via-ink-950/40 to-ink-950/50" />

          {/* Framed 2:3 Vertical Poster */}
          <div 
            onClick={() => onSelectRelease(current)}
            className="relative z-10 w-48 sm:w-56 aspect-[2/3] rounded-2xl overflow-hidden shadow-2xl ring-1 ring-white/20 cursor-pointer group"
          >
            <img
              src={current.poster}
              alt={current.title}
              referrerPolicy="no-referrer"
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = `https://placehold.co/600x900/18181b/faf7f0?text=${encodeURIComponent(current.title)}`;
              }}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute top-3 left-3">
              <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-black/75 text-white backdrop-blur-md border border-white/15">
                {current.statusBadge}
              </span>
            </div>
          </div>

          {/* Thumbnail Selector Rail + Arrows */}
          <div className="relative z-10 flex items-center gap-2 w-full justify-center">
            <button
              onClick={handlePrev}
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white backdrop-blur transition-all"
              aria-label="Previous spotlight"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2 overflow-x-auto py-1 px-1 scrollbar-none">
              {featuredReleases.map((item, i) => (
                <button
                  key={item.id}
                  onClick={() => setCurrentIndex(i)}
                  className={`relative w-9 h-12 rounded-lg overflow-hidden shrink-0 transition-all ${
                    i === currentIndex
                      ? 'ring-2 ring-saffron-400 scale-110 opacity-100'
                      : 'opacity-50 hover:opacity-85'
                  }`}
                  title={item.title}
                >
                  <img
                    src={item.poster}
                    alt={item.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>

            <button
              onClick={handleNext}
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white backdrop-blur transition-all"
              aria-label="Next spotlight"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

      </div>
    </section>
  );
}

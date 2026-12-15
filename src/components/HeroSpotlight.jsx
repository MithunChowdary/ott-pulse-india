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
  Volume2,
  ArrowUpRight
} from 'lucide-react';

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
  const isBookmarked = watchlist.includes(current.id);
  const isDroppingSoon = current.timing === 'next_day';

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev === 0 ? featuredReleases.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % featuredReleases.length);
  };

  return (
    <section className="relative rounded-2xl bg-mono-900 border border-mono-700/80 overflow-hidden h-full flex flex-col justify-between">
      <div className="grid grid-cols-1 md:grid-cols-12 items-stretch h-full">
        
        {/* Left Monochrome Content Column */}
        <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-5 order-2 md:order-1">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-mono font-semibold uppercase tracking-wider bg-white text-black">
                {isDroppingSoon && (
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-600" />
                  </span>
                )}
                Spotlight #{currentIndex + 1}
              </span>

              <span className="px-3 py-1 rounded-full text-[11px] font-mono font-semibold bg-mono-800 text-zinc-200 border border-mono-700">
                {current.platformName}
              </span>

              <span className="px-3 py-1 rounded-full text-[11px] font-mono bg-mono-950 text-zinc-300 border border-mono-800 flex items-center gap-1.5">
                <Calendar className="w-3 h-3 text-zinc-400" />
                {current.releaseDateFormatted}
              </span>
            </div>

            <h1 className="font-display font-bold text-3xl sm:text-4xl text-white tracking-tight leading-[1.1]">
              {current.title}
            </h1>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs font-mono text-zinc-400">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-mono-950 border border-mono-800 text-amber-400 font-semibold">
                <Star className="w-3 h-3 fill-current" />
                {current.imdbRating != null ? current.imdbRating : 'NR'}
              </span>
              <span className="text-white font-semibold">{current.primaryLanguage}</span>
              <span>•</span>
              <span>{current.type}</span>
              <span>•</span>
              <span>{current.duration}</span>
            </div>

            <p className="text-sm text-zinc-300 leading-relaxed line-clamp-3">
              {current.synopsis}
            </p>

            <div className="space-y-1 text-xs text-zinc-400">
              {current.cast?.length > 0 && (
                <p className="truncate">
                  <span className="text-zinc-200 font-semibold">Cast: </span>
                  {current.cast.join(', ')}
                </p>
              )}
              <p className="flex items-center gap-1.5">
                <Volume2 className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                <span className="truncate">Audio: <strong className="text-zinc-200">{current.audioLanguages.join(', ')}</strong></span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-4 border-t border-mono-800">
            <button
              type="button"
              onClick={() => onOpenTrailer(current)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full font-bold text-xs sm:text-sm bg-white hover:bg-zinc-200 text-black transition-all"
            >
              <Play className="w-3.5 h-3.5 fill-black" />
              Watch Trailer
            </button>

            <button
              type="button"
              onClick={() => onSelectRelease(current)}
              className="inline-flex items-center gap-1 px-4 py-2.5 rounded-full font-semibold text-xs sm:text-sm bg-mono-800 hover:bg-mono-700 text-white border border-mono-700 transition-all"
            >
              <span>Details</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => toggleWatchlist(current.id)}
              className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full font-semibold text-xs sm:text-sm border transition-all ${
                isBookmarked
                  ? 'bg-white text-black border-white'
                  : 'bg-mono-950 text-zinc-300 border-mono-700 hover:border-white/50'
              }`}
            >
              {isBookmarked ? <BookmarkCheck className="w-3.5 h-3.5 fill-current" /> : <Bookmark className="w-3.5 h-3.5" />}
              <span>{isBookmarked ? 'Saved' : 'Save'}</span>
            </button>

            <a
              href={current.watchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="ml-auto hidden sm:inline-flex items-center gap-1 text-xs font-mono text-zinc-400 hover:text-white transition-colors"
            >
              <span>{current.platformName}</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>

        {/* Right Poster Showcase */}
        <div className="md:col-span-5 relative bg-mono-950 p-5 sm:p-6 flex flex-col items-center justify-center gap-4 order-1 md:order-2 overflow-hidden border-b md:border-b-0 md:border-l border-mono-800">
          <img
            src={current.backdrop || current.poster}
            alt=""
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover opacity-20 grayscale blur-2xl scale-125 pointer-events-none"
          />

          <div 
            onClick={() => onSelectRelease(current)}
            className="relative z-10 w-40 sm:w-44 aspect-[2/3] rounded-xl overflow-hidden shadow-2xl ring-1 ring-white/15 cursor-pointer group"
          >
            <img
              src={current.poster}
              alt={current.title}
              referrerPolicy="no-referrer"
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = `https://placehold.co/600x900/111113/fafafa?text=${encodeURIComponent(current.title)}`;
              }}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute top-2.5 left-2.5">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-black/80 text-white backdrop-blur-md border border-white/15">
                {isDroppingSoon && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />}
                {current.statusBadge}
              </span>
            </div>
          </div>

          <div className="relative z-10 flex items-center gap-1.5 w-full justify-center">
            <button
              type="button"
              onClick={handlePrev}
              className="p-1.5 rounded-full bg-mono-900 hover:bg-mono-800 text-zinc-300 border border-mono-700 transition-all"
              aria-label="Previous spotlight"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>

            <div className="flex items-center gap-1.5 overflow-x-auto py-1 px-1 scrollbar-none">
              {featuredReleases.map((item, i) => (
                <button
                  type="button"
                  key={item.id}
                  onClick={() => setCurrentIndex(i)}
                  className={`relative w-7 h-10 rounded overflow-hidden shrink-0 transition-all ${
                    i === currentIndex
                      ? 'ring-2 ring-white scale-110 opacity-100'
                      : 'opacity-40 hover:opacity-80 grayscale'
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
              type="button"
              onClick={handleNext}
              className="p-1.5 rounded-full bg-mono-900 hover:bg-mono-800 text-zinc-300 border border-mono-700 transition-all"
              aria-label="Next spotlight"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

      </div>
    </section>
  );
}

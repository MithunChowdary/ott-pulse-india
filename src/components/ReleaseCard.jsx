import React from 'react';
import { 
  Play, 
  Bookmark, 
  BookmarkCheck, 
  Star, 
  Calendar, 
  Share2, 
  Tv,
  Film,
  Volume2,
  ExternalLink
} from 'lucide-react';
import { getPlatformMeta } from '../data/platformsData';

export function ReleaseCard({ 
  release, 
  onSelect, 
  onOpenTrailer, 
  isBookmarked, 
  onToggleWatchlist 
}) {
  const platform = getPlatformMeta(release.platform);

  const handleShare = (e) => {
    e.stopPropagation();
    const text = `🎬 ${release.title} (${release.primaryLanguage}) on ${release.platformName} — ${release.releaseDateFormatted}. Tracked on OTT Pulse India.`;
    if (navigator.share) {
      navigator.share({ title: release.title, text, url: window.location.href }).catch(() => {});
    } else {
      window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, '_blank');
    }
  };

  return (
    <article 
      onClick={() => onSelect(release)}
      className="group relative bg-white dark:bg-obsidian-900 rounded-2xl overflow-hidden border border-paper-200 dark:border-obsidian-800 hover:border-saffron-500/70 shadow-sm hover:shadow-xl hover:shadow-ink-950/10 dark:hover:shadow-black/50 transition-all duration-300 flex flex-col cursor-pointer hover:-translate-y-1"
    >
      {/* True 2:3 Poster Frame */}
      <div className="relative aspect-[2/3] w-full overflow-hidden bg-paper-200 dark:bg-obsidian-850">
        <img
          src={release.poster}
          alt={release.title}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = `https://placehold.co/600x900/1b1916/faf7f0?text=${encodeURIComponent(release.title)}`;
          }}
          className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
        />

        <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/85 via-black/35 to-transparent pointer-events-none" />

        {/* Top Bar: Platform & Bookmark */}
        <div className="absolute top-2.5 left-2.5 right-2.5 z-20 flex items-center justify-between gap-2 pointer-events-none">
          <span 
            className="px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wide text-white shadow-md pointer-events-auto"
            style={{ backgroundColor: platform.color === '#FFFFFF' ? '#18181B' : platform.color }}
          >
            {release.platformName}
          </span>

          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onToggleWatchlist(release.id);
            }}
            aria-label={isBookmarked ? `Remove ${release.title} from saved` : `Save ${release.title} to watchlist`}
            className={`p-2 rounded-full backdrop-blur-md pointer-events-auto transition-transform active:scale-90 ${
              isBookmarked
                ? 'bg-saffron-500 text-white shadow-md ring-2 ring-white/40'
                : 'bg-black/60 hover:bg-black/85 text-white border border-white/20'
            }`}
            title={isBookmarked ? 'Remove from Saved' : 'Save to Watchlist'}
          >
            {isBookmarked ? <BookmarkCheck className="w-3.5 h-3.5 fill-current" /> : <Bookmark className="w-3.5 h-3.5" />}
          </button>
        </div>

        {/* Center Trailer Button on Hover */}
        <div className="absolute inset-0 z-10 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none">
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onOpenTrailer(release);
            }}
            className="pointer-events-auto flex items-center gap-1.5 px-4 py-2 rounded-full bg-saffron-500 hover:bg-saffron-600 text-white font-bold text-xs shadow-xl backdrop-blur-sm transform scale-90 group-hover:scale-100 transition-all"
          >
            <Play className="w-3.5 h-3.5 fill-white" />
            <span>Trailer</span>
          </button>
        </div>

        {/* Bottom Poster Stamp: IMDb & Release Status */}
        <div className="absolute bottom-2 left-2 right-2 sm:bottom-2.5 sm:left-2.5 sm:right-2.5 flex items-center justify-between gap-1.5 text-[10px] sm:text-[11px]">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/75 backdrop-blur-sm text-amber-400 font-mono font-bold shrink-0">
            <Star className="w-3 h-3 fill-current" />
            {release.imdbRating}
          </span>

          <span className="px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-mono font-bold bg-white/95 text-ink-950 shadow-sm truncate min-w-0 max-w-[105px] sm:max-w-[140px]">
            {release.statusBadge}
          </span>
        </div>
      </div>

      {/* Card Editorial Metadata */}
      <div className="p-3 sm:p-4 flex flex-col flex-1 justify-between gap-2.5 min-w-0">
        <div>
          <div className="flex items-center justify-between text-[11px] mb-1">
            <span className="font-mono font-bold text-saffron-600 dark:text-saffron-400 uppercase tracking-wider">
              {release.primaryLanguage}
            </span>
            <span className="text-ink-500 dark:text-paper-300 font-medium flex items-center gap-1">
              {release.type === 'Series' ? <Tv className="w-3 h-3" /> : <Film className="w-3 h-3" />}
              {release.type}
            </span>
          </div>

          <h3 className="font-display font-bold text-base sm:text-lg text-ink-950 dark:text-paper-50 group-hover:text-saffron-600 dark:group-hover:text-saffron-400 transition-colors line-clamp-1 leading-snug">
            {release.title}
          </h3>

          <div className="flex items-center gap-1 text-[11px] text-ink-500 dark:text-paper-300 mt-1">
            <Volume2 className="w-3 h-3 shrink-0 text-peacock-600 dark:text-peacock-400" />
            <span className="truncate">
              {release.audioLanguages.join(', ')}
            </span>
          </div>

          <div className="flex flex-wrap gap-1 mt-2">
            {(release.genre || []).slice(0, 2).map((g, idx) => (
              <span 
                key={idx} 
                className="px-2 py-0.5 rounded-full text-[10px] bg-paper-100 dark:bg-obsidian-800 text-ink-700 dark:text-paper-200 font-medium"
              >
                {g}
              </span>
            ))}
          </div>
        </div>

        <div className="pt-2.5 border-t border-paper-200 dark:border-obsidian-800 flex items-center justify-between gap-1.5 text-xs min-w-0">
          <div className="flex items-center gap-1 text-ink-700 dark:text-paper-200 font-mono font-semibold text-[10px] sm:text-[11px] min-w-0 flex-1">
            <Calendar className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-saffron-500 shrink-0" />
            <span className="truncate">{release.releaseDateFormatted}</span>
          </div>

          <div className="flex items-center gap-0.5 sm:gap-1 shrink-0">
            <button
              type="button"
              onClick={handleShare}
              className="p-1 sm:p-1.5 rounded-full text-ink-400 hover:text-ink-900 dark:hover:text-white hover:bg-paper-100 dark:hover:bg-obsidian-800 transition-all"
              title="Share"
            >
              <Share2 className="w-3.5 h-3.5" />
            </button>

            <a
              href={release.watchUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="p-1 sm:p-1.5 rounded-full text-ink-400 hover:text-peacock-600 dark:hover:text-peacock-400 hover:bg-paper-100 dark:hover:bg-obsidian-800 transition-all"
              title={`Open on ${release.platformName}`}
            >
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}

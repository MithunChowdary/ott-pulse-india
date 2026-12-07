import React from 'react';
import { 
  X, 
  Trash2, 
  Play, 
  Star, 
  Calendar, 
  BookmarkCheck,
  Share2
} from 'lucide-react';
import { getPlatformMeta } from '../data/platformsData';

export function WatchlistDrawer({ 
  isOpen, 
  onClose, 
  watchlistIds, 
  allReleases, 
  onRemove, 
  onSelectRelease,
  onOpenTrailer 
}) {
  if (!isOpen) return null;

  const watchlistReleases = allReleases.filter(r => watchlistIds.includes(r.id));

  const handleShareWatchlist = () => {
    const titles = watchlistReleases.map(r => `• ${r.title} (${r.platformName} - ${r.releaseDateFormatted})`).join('\n');
    const text = `🎬 My OTT Watchlist:\n\n${titles}\n\n${window.location.href}`;
    if (navigator.share) {
      navigator.share({ title: 'My OTT Watchlist', text, url: window.location.href }).catch(() => {});
    } else {
      window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, '_blank');
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden animate-fade-in">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-paper-50 dark:bg-obsidian-900 border-l border-paper-200 dark:border-obsidian-800 shadow-2xl flex flex-col">
          
          <div className="p-6 border-b border-paper-200 dark:border-obsidian-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BookmarkCheck className="w-5 h-5 text-saffron-500" />
              <h2 className="font-display font-black text-xl text-ink-950 dark:text-paper-50">
                Saved Watchlist
              </h2>
              <span className="font-mono px-2 py-0.5 rounded-full text-xs font-bold bg-saffron-500 text-white">
                {watchlistReleases.length}
              </span>
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-full bg-paper-100 dark:bg-obsidian-800 text-ink-700 dark:text-paper-200 hover:bg-paper-200 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {watchlistReleases.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-3">
                <div className="w-16 h-16 rounded-full bg-paper-100 dark:bg-obsidian-800 flex items-center justify-center text-ink-400">
                  <BookmarkCheck className="w-8 h-8" />
                </div>
                <h3 className="font-display font-bold text-lg text-ink-950 dark:text-paper-50">
                  No saved releases yet
                </h3>
                <p className="text-xs text-ink-500 dark:text-paper-300 max-w-xs">
                  Tap the bookmark icon on any Telugu, Hindi, Tamil, Kannada, or English title to save it here.
                </p>
              </div>
            ) : (
              watchlistReleases.map((release) => {
                const platform = getPlatformMeta(release.platform);
                return (
                  <div
                    key={release.id}
                    className="flex gap-4 p-3 rounded-2xl bg-white dark:bg-obsidian-950 border border-paper-200 dark:border-obsidian-800 transition-all group"
                  >
                    <div 
                      onClick={() => {
                        onSelectRelease(release);
                        onClose();
                      }}
                      className="relative w-20 aspect-[2/3] rounded-xl overflow-hidden shrink-0 cursor-pointer bg-paper-200"
                    >
                      <img
                        src={release.poster}
                        alt={release.title}
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = `https://placehold.co/300x450/1b1916/faf7f0?text=${encodeURIComponent(release.title)}`;
                        }}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                    </div>

                    <div className="flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between gap-1 mb-1">
                          <span 
                            className="px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase text-white"
                            style={{ backgroundColor: platform.color === '#FFFFFF' ? '#18181B' : platform.color }}
                          >
                            {release.platformName}
                          </span>
                          <span className="text-[11px] font-mono text-amber-600 dark:text-amber-400 font-bold flex items-center gap-0.5">
                            <Star className="w-3 h-3 fill-current" />
                            {release.imdbRating}
                          </span>
                        </div>

                        <h4 
                          onClick={() => {
                            onSelectRelease(release);
                            onClose();
                          }}
                          className="font-display font-bold text-sm text-ink-950 dark:text-paper-50 hover:text-saffron-500 cursor-pointer line-clamp-1"
                        >
                          {release.title}
                        </h4>

                        <p className="text-[11px] font-mono text-ink-500 dark:text-paper-300 mt-0.5 flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-saffron-500" />
                          <span>{release.releaseDateFormatted}</span>
                        </p>
                      </div>

                      <div className="flex items-center justify-between pt-2">
                        <button
                          onClick={() => {
                            onOpenTrailer(release);
                            onClose();
                          }}
                          className="flex items-center gap-1 text-[11px] font-bold text-saffron-600 dark:text-saffron-400 hover:underline"
                        >
                          <Play className="w-3 h-3 fill-current" />
                          <span>Trailer</span>
                        </button>

                        <button
                          onClick={() => onRemove(release.id)}
                          className="p-1.5 rounded-full text-ink-400 hover:text-saffron-500 hover:bg-paper-100 dark:hover:bg-obsidian-800 transition-all"
                          title="Remove"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {watchlistReleases.length > 0 && (
            <div className="p-4 border-t border-paper-200 dark:border-obsidian-800 bg-white dark:bg-obsidian-950">
              <button
                onClick={handleShareWatchlist}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-full font-bold text-xs sm:text-sm bg-peacock-600 hover:bg-peacock-500 text-white shadow-md transition-all"
              >
                <Share2 className="w-4 h-4" />
                <span>Share Watchlist to WhatsApp</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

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
    const text = `My OTT Watchlist:\n\n${titles}\n\n${window.location.href}`;
    if (navigator.share) {
      navigator.share({ title: 'My OTT Watchlist', text, url: window.location.href }).catch(() => {});
    } else {
      window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, '_blank');
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden animate-fade-in">
      <div className="absolute inset-0 bg-black/75 backdrop-blur-sm" onClick={onClose} />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-mono-900 border-l border-mono-700 shadow-2xl flex flex-col">
          
          <div className="p-6 border-b border-mono-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BookmarkCheck className="w-5 h-5 text-white" />
              <h2 className="font-display font-bold text-xl text-white">
                Saved Watchlist
              </h2>
              <span className="font-mono px-2 py-0.5 rounded-full text-xs font-bold bg-white text-black">
                {watchlistReleases.length}
              </span>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-full bg-mono-800 text-zinc-300 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {watchlistReleases.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-3">
                <div className="w-16 h-16 rounded-full bg-mono-950 border border-mono-800 flex items-center justify-center text-zinc-500">
                  <BookmarkCheck className="w-8 h-8" />
                </div>
                <h3 className="font-display font-bold text-lg text-white">
                  No saved releases yet
                </h3>
                <p className="text-xs text-zinc-400 max-w-xs">
                  Tap the bookmark icon on any Telugu, Hindi, Tamil, Kannada, or English title to save it here.
                </p>
              </div>
            ) : (
              watchlistReleases.map((release) => (
                <div
                  key={release.id}
                  className="flex gap-4 p-3 rounded-2xl bg-mono-950 border border-mono-800 transition-all group"
                >
                  <div 
                    onClick={() => {
                      onSelectRelease(release);
                      onClose();
                    }}
                    className="relative w-20 aspect-[2/3] rounded-xl overflow-hidden shrink-0 cursor-pointer bg-mono-900"
                  >
                    <img
                      src={release.poster}
                      alt={release.title}
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = `https://placehold.co/300x450/111113/fafafa?text=${encodeURIComponent(release.title)}`;
                      }}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    />
                  </div>

                  <div className="flex-1 flex flex-col justify-between min-w-0">
                    <div>
                      <div className="flex items-center justify-between gap-1 mb-1">
                        <span className="px-2 py-0.5 rounded-full text-[9px] font-mono font-bold uppercase bg-white text-black">
                          {release.platformName}
                        </span>
                        <span className="text-[11px] font-mono text-amber-400 font-bold flex items-center gap-0.5">
                          <Star className="w-3 h-3 fill-current" />
                          {release.imdbRating != null ? release.imdbRating : 'NR'}
                        </span>
                      </div>

                      <h4 
                        onClick={() => {
                          onSelectRelease(release);
                          onClose();
                        }}
                        className="font-display font-bold text-sm text-white hover:text-zinc-300 cursor-pointer line-clamp-1"
                      >
                        {release.title}
                      </h4>

                      <p className="text-[11px] font-mono text-zinc-400 mt-0.5 flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-zinc-500 shrink-0" />
                        <span className="truncate">{release.releaseDateFormatted}</span>
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <button
                        type="button"
                        onClick={() => {
                          onOpenTrailer(release);
                          onClose();
                        }}
                        className="flex items-center gap-1 text-[11px] font-bold text-white hover:underline"
                      >
                        <Play className="w-3 h-3 fill-white" />
                        <span>Trailer</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onRemove(release.id)}
                        className="p-1.5 rounded-full text-zinc-500 hover:text-white hover:bg-mono-800 transition-all"
                        title="Remove"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {watchlistReleases.length > 0 && (
            <div className="p-4 border-t border-mono-800 bg-mono-950">
              <button
                type="button"
                onClick={handleShareWatchlist}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-full font-bold text-xs sm:text-sm bg-white hover:bg-zinc-200 text-black transition-all"
              >
                <Share2 className="w-4 h-4" />
                <span>Share Watchlist</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

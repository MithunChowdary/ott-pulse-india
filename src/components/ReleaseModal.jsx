import React, { useEffect } from 'react';
import { 
  X, 
  Play, 
  Bookmark, 
  BookmarkCheck, 
  Star, 
  Calendar, 
  Volume2, 
  Share2, 
  ExternalLink,
  CheckCircle2,
  CalendarPlus
} from 'lucide-react';

export function ReleaseModal({ 
  release, 
  onClose, 
  isBookmarked, 
  onToggleWatchlist,
  autoPlayTrailer = false 
}) {
  if (!release) return null;

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const createGoogleCalendarLink = () => {
    const title = encodeURIComponent(`OTT Release: ${release.title} on ${release.platformName}`);
    const details = encodeURIComponent(`Watch ${release.title} streaming on ${release.platformName}. Languages: ${release.audioLanguages.join(', ')}.`);
    const cleanDate = (release.releaseDate || '2026-12-09').replace(/-/g, '');
    const dates = `${cleanDate}T000000Z/${cleanDate}T020000Z`;
    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&details=${details}&dates=${dates}`;
  };

  const handleShare = () => {
    const text = `${release.title} (${release.primaryLanguage}) on ${release.platformName} — ${release.releaseDateFormatted}`;
    if (navigator.share) {
      navigator.share({ title: release.title, text, url: window.location.href }).catch(() => {});
    } else {
      window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, '_blank');
    }
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md overflow-y-auto animate-fade-in"
      onClick={onClose}
    >
      <div 
        className="relative w-full max-w-4xl bg-mono-900 rounded-2xl border border-mono-700 shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 z-20 p-2 rounded-full bg-black/80 hover:bg-black text-white border border-white/15 transition-all"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="overflow-y-auto">
          {release.trailerYoutubeId ? (
            <div className="relative aspect-video w-full bg-black">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${release.trailerYoutubeId}?autoplay=${autoPlayTrailer ? 1 : 0}&rel=0`}
                title={`${release.title} Trailer`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="w-full h-full border-0"
              />
            </div>
          ) : (
            <div className="relative h-72 sm:h-96 w-full overflow-hidden bg-mono-950">
              <img
                src={release.backdrop || release.poster}
                alt={release.title}
                referrerPolicy="no-referrer"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = release.poster;
                }}
                className="w-full h-full object-cover object-center opacity-85"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-mono-900 via-black/40 to-transparent" />
              <a
                href={`https://www.youtube.com/results?search_query=${encodeURIComponent(`${release.title} ${release.primaryLanguage} official trailer`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="absolute bottom-5 left-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white hover:bg-zinc-200 text-black font-bold text-xs shadow-xl transition-all"
              >
                <Play className="w-4 h-4 fill-black" />
                <span>Watch Trailer on YouTube</span>
              </a>
            </div>
          )}

          <div className="p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-mono font-bold uppercase bg-white text-black">
                {release.platformName}
              </span>

              <span className="px-3 py-1 rounded-full text-xs font-mono font-semibold bg-mono-950 text-zinc-200 border border-mono-700">
                {release.statusBadge}
              </span>

              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-mono font-bold text-amber-400 bg-mono-950 border border-mono-800">
                <Star className="w-3.5 h-3.5 fill-current" />
                {release.imdbRating != null ? `${release.imdbRating} IMDb` : 'Unrated'}
              </span>

              <span className="px-2.5 py-1 rounded-full text-xs font-mono bg-mono-950 text-zinc-300 border border-mono-800">
                {release.certification}
              </span>

              <span className="px-2.5 py-1 rounded-full text-xs font-mono bg-mono-950 text-zinc-300 border border-mono-800">
                {release.duration}
              </span>
            </div>

            <div>
              <div className="flex items-center gap-2 text-xs font-mono font-semibold text-zinc-400 uppercase tracking-wider mb-1">
                <span className="text-white">{release.primaryLanguage}</span>
                <span>•</span>
                <span>{release.type}</span>
              </div>
              <h2 className="font-display font-bold text-3xl sm:text-4xl text-white">
                {release.title}
              </h2>
              <div className="flex flex-wrap items-center gap-2 text-sm text-zinc-400 font-medium mt-1.5">
                <Calendar className="w-4 h-4 text-zinc-300" />
                <span>
                  OTT Date: <strong className="font-mono text-white">{release.releaseDateFormatted}</strong>
                  {release.releaseDate ? ` (${release.releaseDate})` : ''}
                </span>
                {release.theatricalReleaseDate && release.theatricalReleaseDate !== release.releaseDate && (
                  <span className="text-xs font-mono text-zinc-500">
                    • Theatrical: {release.theatricalReleaseDate}
                  </span>
                )}
              </div>
            </div>

            <div>
              <h4 className="text-[11px] font-mono font-semibold uppercase tracking-wider text-zinc-500 mb-1.5">
                Synopsis
              </h4>
              <p className="text-sm sm:text-base text-zinc-300 leading-relaxed">
                {release.synopsis}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-mono-950 border border-mono-800">
              <div>
                <p className="text-[11px] font-mono text-zinc-500 font-semibold uppercase tracking-wider mb-1">Cast</p>
                <p className="text-sm text-zinc-200 font-medium">{(release.cast || []).join(', ')}</p>
              </div>
              <div>
                <p className="text-[11px] font-mono text-zinc-500 font-semibold uppercase tracking-wider mb-1">Director / Crew</p>
                <p className="text-sm text-zinc-200 font-medium">{release.director}</p>
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2 mb-2">
                <Volume2 className="w-4 h-4 text-zinc-400" />
                <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-zinc-400">
                  Available Audio Tracks
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {(release.audioLanguages || []).map((lang, idx) => (
                  <span 
                    key={idx}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-mono-950 text-zinc-200 border border-mono-800"
                  >
                    <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                    {lang}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-mono-800">
              <a
                href={release.watchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full font-bold text-sm bg-white hover:bg-zinc-200 text-black transition-all"
              >
                <span>Stream on {release.platformName}</span>
                <ExternalLink className="w-4 h-4" />
              </a>

              <button
                type="button"
                onClick={() => onToggleWatchlist(release.id)}
                className={`inline-flex items-center gap-2 px-5 py-3 rounded-full font-bold text-sm border transition-all ${
                  isBookmarked
                    ? 'bg-white text-black border-white'
                    : 'bg-mono-950 text-white border-mono-700 hover:border-white/50'
                }`}
              >
                {isBookmarked ? <BookmarkCheck className="w-4 h-4 fill-current" /> : <Bookmark className="w-4 h-4" />}
                <span>{isBookmarked ? 'Saved' : 'Save to Watchlist'}</span>
              </button>

              <a
                href={createGoogleCalendarLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-3 rounded-full font-semibold text-sm bg-mono-950 text-zinc-200 border border-mono-700 hover:border-white/50 transition-all"
              >
                <CalendarPlus className="w-4 h-4" />
                <span>Calendar</span>
              </a>

              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-full font-semibold text-sm bg-mono-800 hover:bg-mono-700 text-white border border-mono-700 transition-all ml-auto"
              >
                <Share2 className="w-4 h-4" />
                <span>Share</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

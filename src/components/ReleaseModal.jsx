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
import { getPlatformMeta } from '../data/platformsData';

export function ReleaseModal({ 
  release, 
  onClose, 
  isBookmarked, 
  onToggleWatchlist,
  autoPlayTrailer = false 
}) {
  if (!release) return null;

  const platform = getPlatformMeta(release.platform);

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
    const cleanDate = (release.releaseDate || '2026-12-06').replace(/-/g, '');
    const dates = `${cleanDate}T000000Z/${cleanDate}T020000Z`;
    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&details=${details}&dates=${dates}`;
  };

  const handleShare = () => {
    const text = `🎬 *${release.title}* (${release.primaryLanguage}) on *${release.platformName}*\n🗓️ ${release.releaseDateFormatted}\n⭐ IMDb: ${release.imdbRating}\n🎧 Audio: ${release.audioLanguages.join(', ')}\n${window.location.href}`;
    if (navigator.share) {
      navigator.share({ title: release.title, text, url: window.location.href }).catch(() => {});
    } else {
      window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, '_blank');
    }
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/75 backdrop-blur-md overflow-y-auto animate-fade-in"
      onClick={onClose}
    >
      <div 
        className="relative w-full max-w-4xl bg-paper-50 dark:bg-obsidian-900 rounded-3xl border border-paper-200 dark:border-obsidian-800 shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 p-2 rounded-full bg-black/70 hover:bg-black text-white transition-all backdrop-blur"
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
            <div className="relative h-72 sm:h-96 w-full overflow-hidden bg-ink-950">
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
              <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/35 to-transparent" />
              <a
                href={`https://www.youtube.com/results?search_query=${encodeURIComponent(`${release.title} ${release.primaryLanguage} official trailer`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="absolute bottom-5 left-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-saffron-500 hover:bg-saffron-600 text-white font-bold text-xs shadow-xl transition-all"
              >
                <Play className="w-4 h-4 fill-white" />
                <span>Watch Trailer on YouTube</span>
              </a>
            </div>
          )}

          <div className="p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center gap-2">
              <span 
                className="px-3 py-1 rounded-full text-xs font-extrabold uppercase text-white"
                style={{ backgroundColor: platform.color === '#FFFFFF' ? '#18181B' : platform.color }}
              >
                {release.platformName}
              </span>

              <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-paper-100 dark:bg-obsidian-800 text-ink-900 dark:text-paper-100 border border-paper-200 dark:border-obsidian-800">
                {release.statusBadge}
              </span>

              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-mono font-bold text-amber-700 dark:text-amber-300 bg-amber-500/15">
                <Star className="w-3.5 h-3.5 fill-current" />
                {release.imdbRating} IMDb
              </span>

              <span className="px-2.5 py-1 rounded-full text-xs font-mono bg-paper-100 dark:bg-obsidian-800 text-ink-700 dark:text-paper-200">
                {release.certification}
              </span>

              <span className="px-2.5 py-1 rounded-full text-xs font-mono bg-paper-100 dark:bg-obsidian-800 text-ink-700 dark:text-paper-200">
                {release.duration}
              </span>
            </div>

            <div>
              <div className="flex items-center gap-2 text-xs font-mono font-bold text-saffron-600 dark:text-saffron-400 uppercase tracking-wider mb-1">
                <span>{release.primaryLanguage}</span>
                <span>•</span>
                <span>{release.type}</span>
              </div>
              <h2 className="font-display font-black text-3xl sm:text-4xl text-ink-950 dark:text-paper-50">
                {release.title}
              </h2>
              <div className="flex items-center gap-2 text-sm text-ink-600 dark:text-paper-300 font-medium mt-1.5">
                <Calendar className="w-4 h-4 text-saffron-500" />
                <span>Release Date: <strong className="font-mono">{release.releaseDateFormatted}</strong> ({release.releaseDate})</span>
              </div>
            </div>

            <div>
              <h4 className="text-[11px] font-mono font-bold uppercase tracking-wider text-ink-500 dark:text-paper-300 mb-1.5">
                Synopsis
              </h4>
              <p className="text-sm sm:text-base text-ink-700 dark:text-paper-200 leading-relaxed">
                {release.synopsis}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-white dark:bg-obsidian-950 border border-paper-200 dark:border-obsidian-800">
              <div>
                <p className="text-[11px] font-mono text-ink-500 dark:text-paper-300 font-bold uppercase tracking-wider mb-1">Cast</p>
                <p className="text-sm text-ink-900 dark:text-paper-100 font-medium">{(release.cast || []).join(', ')}</p>
              </div>
              <div>
                <p className="text-[11px] font-mono text-ink-500 dark:text-paper-300 font-bold uppercase tracking-wider mb-1">Director / Crew</p>
                <p className="text-sm text-ink-900 dark:text-paper-100 font-medium">{release.director}</p>
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2 mb-2">
                <Volume2 className="w-4 h-4 text-peacock-600 dark:text-peacock-400" />
                <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-ink-700 dark:text-paper-200">
                  Available Audio Tracks
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {(release.audioLanguages || []).map((lang, idx) => (
                  <span 
                    key={idx}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-white dark:bg-obsidian-850 text-ink-900 dark:text-paper-100 border border-paper-200 dark:border-obsidian-800"
                  >
                    <CheckCircle2 className="w-3 h-3 text-peacock-500" />
                    {lang}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-paper-200 dark:border-obsidian-800">
              <a
                href={release.watchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full font-bold text-sm bg-saffron-500 hover:bg-saffron-600 text-white shadow-lg transition-all"
              >
                <span>Stream on {release.platformName}</span>
                <ExternalLink className="w-4 h-4" />
              </a>

              <button
                onClick={() => onToggleWatchlist(release.id)}
                className={`inline-flex items-center gap-2 px-5 py-3 rounded-full font-bold text-sm border transition-all ${
                  isBookmarked
                    ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/40'
                    : 'bg-white dark:bg-obsidian-850 text-ink-900 dark:text-paper-100 border-paper-200 dark:border-obsidian-800'
                }`}
              >
                {isBookmarked ? <BookmarkCheck className="w-4 h-4 fill-current" /> : <Bookmark className="w-4 h-4" />}
                <span>{isBookmarked ? 'Saved' : 'Save to Watchlist'}</span>
              </button>

              <a
                href={createGoogleCalendarLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-3 rounded-full font-semibold text-sm bg-white dark:bg-obsidian-850 text-ink-700 dark:text-paper-200 border border-paper-200 dark:border-obsidian-800 hover:border-peacock-500/50 transition-all"
              >
                <CalendarPlus className="w-4 h-4 text-peacock-600 dark:text-peacock-400" />
                <span>Calendar</span>
              </a>

              <button
                onClick={handleShare}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-full font-bold text-sm bg-peacock-600 hover:bg-peacock-500 text-white transition-all ml-auto"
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

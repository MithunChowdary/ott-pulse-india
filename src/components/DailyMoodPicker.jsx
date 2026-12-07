import React, { useState, useEffect, useMemo } from 'react';
import { 
  RotateCw, 
  Play, 
  Star, 
  Volume2, 
  ExternalLink,
  Bookmark,
  Ticket
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { DAILY_MOODS, LANGUAGES } from '../data/releasesData';
import { getPlatformMeta } from '../data/platformsData';

export function DailyMoodPicker({ 
  releases, 
  onSelectRelease, 
  onOpenTrailer, 
  watchlist, 
  onToggleWatchlist 
}) {
  const [selectedMood, setSelectedMood] = useState('all');
  const [selectedLanguage, setSelectedLanguage] = useState('all');
  const [currentPick, setCurrentPick] = useState(() => {
    return releases.find(r => r.isDailyPick) || releases[0];
  });
  const [isSpinning, setIsSpinning] = useState(false);

  const candidates = useMemo(() => {
    let list = releases.filter(r => r.isDailyPick || r.imdbRating >= 7.0);
    if (selectedMood !== 'all') {
      const moodMatches = list.filter(r => r.mood === selectedMood);
      if (moodMatches.length > 0) list = moodMatches;
      else {
        const allMood = releases.filter(r => r.mood === selectedMood);
        if (allMood.length > 0) list = allMood;
      }
    }
    if (selectedLanguage !== 'all') {
      const langMatches = list.filter(
        r => r.primaryLanguage === selectedLanguage || (r.audioLanguages || []).includes(selectedLanguage)
      );
      if (langMatches.length > 0) list = langMatches;
    }
    return list.length > 0 ? list : releases;
  }, [releases, selectedMood, selectedLanguage]);

  useEffect(() => {
    if (candidates.length > 0 && (!currentPick || !candidates.some(c => c.id === currentPick.id))) {
      setCurrentPick(candidates[0]);
    }
  }, [candidates, currentPick]);

  if (!currentPick) return null;

  const handleRoll = () => {
    setIsSpinning(true);
    let counter = 0;
    const interval = setInterval(() => {
      const randomItem = candidates[Math.floor(Math.random() * candidates.length)];
      setCurrentPick(randomItem);
      counter++;
      if (counter > 8) {
        clearInterval(interval);
        setIsSpinning(false);
        try {
          confetti({ particleCount: 50, spread: 65, origin: { y: 0.65 } });
        } catch {}
      }
    }, 85);
  };

  const alternativePicks = candidates
    .filter(item => item.id !== currentPick.id)
    .slice(0, 4);

  const platform = getPlatformMeta(currentPick.platform);
  const isBookmarked = watchlist.includes(currentPick.id);

  return (
    <section className="relative rounded-[2rem] bg-gradient-to-br from-paper-100 via-white to-amber-50 dark:from-obsidian-900 dark:via-obsidian-850 dark:to-obsidian-900 border-2 border-dashed border-saffron-500/50 p-6 sm:p-8 mb-10 shadow-lg">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-saffron-500/15 text-saffron-600 dark:text-saffron-400 font-mono text-[11px] font-bold uppercase tracking-wider mb-2">
            <Ticket className="w-3.5 h-3.5" />
            <span>Tonight's Cinema Pass • {candidates.length} Suggestions Ready</span>
          </div>
          <h2 className="font-display font-black text-2xl sm:text-3xl text-ink-950 dark:text-paper-50">
            What Should You Watch Tonight?
          </h2>
          <p className="text-xs sm:text-sm text-ink-500 dark:text-paper-300 mt-0.5">
            Pick your mood & language, then spin for a curated recommendation.
          </p>
        </div>

        <button
          onClick={handleRoll}
          disabled={isSpinning}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full font-bold text-sm bg-saffron-500 hover:bg-saffron-600 text-white shadow-lg shadow-saffron-500/25 transition-all hover:-translate-y-0.5 disabled:opacity-75 shrink-0"
        >
          <RotateCw className={`w-4 h-4 ${isSpinning ? 'animate-spin' : ''}`} />
          <span>{isSpinning ? 'Picking...' : 'Spin Tonight’s Pick'}</span>
        </button>
      </div>

      {/* Mood Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-3 scrollbar-none">
        {DAILY_MOODS.map((mood) => (
          <button
            key={mood.id}
            onClick={() => setSelectedMood(mood.id)}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all border ${
              selectedMood === mood.id
                ? 'bg-ink-950 dark:bg-saffron-500 text-white border-ink-950 dark:border-saffron-500'
                : 'bg-white dark:bg-obsidian-900 text-ink-700 dark:text-paper-200 border-paper-200 dark:border-obsidian-800 hover:border-saffron-500/60'
            }`}
          >
            <span>{mood.emoji}</span>
            <span>{mood.label}</span>
          </button>
        ))}
      </div>

      {/* Language Filter inside Daily Picker */}
      <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-5 scrollbar-none">
        <span className="text-[11px] font-mono font-bold uppercase text-ink-500 dark:text-paper-300 shrink-0">
          Language:
        </span>
        {LANGUAGES.map((lang) => (
          <button
            key={lang.id}
            onClick={() => setSelectedLanguage(lang.id)}
            className={`px-3 py-1 rounded-full text-[11px] font-bold whitespace-nowrap transition-all border ${
              selectedLanguage === lang.id
                ? 'bg-peacock-600 text-white border-peacock-600'
                : 'bg-white/80 dark:bg-obsidian-900 text-ink-600 dark:text-paper-300 border-paper-200 dark:border-obsidian-800 hover:border-peacock-500/50'
            }`}
          >
            {lang.id === 'all' ? 'All' : lang.id}
          </button>
        ))}
      </div>

      {/* Selected Movie Ticket */}
      <div className="rounded-2xl bg-white dark:bg-obsidian-950 border border-paper-200 dark:border-obsidian-800 p-4 sm:p-6 flex flex-col sm:flex-row gap-6 items-center shadow-sm">
        <div 
          onClick={() => onSelectRelease(currentPick)}
          className="relative w-44 sm:w-40 aspect-[2/3] rounded-xl overflow-hidden shadow-lg shrink-0 cursor-pointer group bg-paper-200"
        >
          <img
            src={currentPick.poster}
            alt={currentPick.title}
            referrerPolicy="no-referrer"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = `https://placehold.co/600x900/1b1916/faf7f0?text=${encodeURIComponent(currentPick.title)}`;
            }}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <span 
            className="absolute top-2 left-2 px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase text-white shadow"
            style={{ backgroundColor: platform.color === '#FFFFFF' ? '#18181B' : platform.color }}
          >
            {currentPick.platformName}
          </span>
        </div>

        <div className="flex-1 space-y-3 text-center sm:text-left">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 text-xs font-mono">
            <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 font-bold flex items-center gap-1">
              <Star className="w-3 h-3 fill-current" /> {currentPick.imdbRating}
            </span>
            <span className="text-saffron-600 dark:text-saffron-400 font-bold">{currentPick.primaryLanguage}</span>
            <span className="text-ink-400">•</span>
            <span className="text-ink-600 dark:text-paper-300">{currentPick.mood}</span>
            <span className="text-ink-400">•</span>
            <span className="text-ink-600 dark:text-paper-300">{currentPick.releaseDateFormatted}</span>
          </div>

          <h3 
            onClick={() => onSelectRelease(currentPick)}
            className="font-display font-black text-2xl sm:text-3xl text-ink-950 dark:text-paper-50 hover:text-saffron-500 transition-colors cursor-pointer"
          >
            {currentPick.title}
          </h3>

          <p className="text-sm text-ink-700 dark:text-paper-200 line-clamp-3 leading-relaxed">
            {currentPick.synopsis}
          </p>

          <div className="flex items-center justify-center sm:justify-start gap-1.5 text-xs text-ink-500 dark:text-paper-300">
            <Volume2 className="w-3.5 h-3.5 text-peacock-600 dark:text-peacock-400" />
            <span>Audio: <strong>{currentPick.audioLanguages.join(', ')}</strong></span>
          </div>

          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5 pt-2">
            <button
              onClick={() => onOpenTrailer(currentPick)}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full font-bold text-xs bg-saffron-500 hover:bg-saffron-600 text-white shadow-md transition-all"
            >
              <Play className="w-3.5 h-3.5 fill-white" />
              Watch Trailer
            </button>

            <a
              href={currentPick.watchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full font-bold text-xs bg-paper-100 dark:bg-obsidian-800 hover:bg-paper-200 text-ink-900 dark:text-paper-100 transition-all"
            >
              <span>Stream on {currentPick.platformName}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>

            <button
              onClick={() => onToggleWatchlist(currentPick.id)}
              className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-bold border transition-all ${
                isBookmarked
                  ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/40'
                  : 'bg-white dark:bg-obsidian-900 text-ink-700 dark:text-paper-200 border-paper-200 dark:border-obsidian-800'
              }`}
            >
              <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-current' : ''}`} />
              <span>{isBookmarked ? 'Saved' : 'Save'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Quick Alternative Picks */}
      {alternativePicks.length > 0 && (
        <div className="mt-5">
          <p className="text-[11px] font-mono font-bold uppercase tracking-wider text-ink-500 dark:text-paper-300 mb-2.5">
            More Top Suggestions For This Mood
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {alternativePicks.map((item) => (
              <button
                key={item.id}
                onClick={() => setCurrentPick(item)}
                className="flex items-center gap-3 p-2 rounded-xl bg-white/80 dark:bg-obsidian-950/80 hover:bg-white dark:hover:bg-obsidian-950 border border-paper-200 dark:border-obsidian-800 hover:border-saffron-500/60 text-left transition-all group"
              >
                <img
                  src={item.poster}
                  alt={item.title}
                  referrerPolicy="no-referrer"
                  className="w-11 h-16 rounded-lg object-cover shrink-0 bg-paper-200"
                />
                <div className="min-w-0">
                  <p className="font-display font-bold text-xs text-ink-950 dark:text-paper-50 group-hover:text-saffron-500 truncate">
                    {item.title}
                  </p>
                  <p className="text-[10px] font-mono text-ink-500 dark:text-paper-300 truncate">
                    {item.primaryLanguage} • {item.platformName}
                  </p>
                  <p className="text-[10px] font-mono text-amber-600 dark:text-amber-400 font-bold">
                    ★ {item.imdbRating}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

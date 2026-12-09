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
          confetti({ particleCount: 45, spread: 60, origin: { y: 0.65 } });
        } catch {}
      }
    }, 85);
  };

  const alternativePicks = candidates
    .filter(item => item.id !== currentPick.id)
    .slice(0, 4);

  const isBookmarked = watchlist.includes(currentPick.id);

  return (
    <section className="relative rounded-2xl bg-mono-900 border border-dashed border-mono-600 p-6 sm:p-8 mb-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-mono-950 border border-mono-700 text-zinc-300 font-mono text-[11px] font-semibold uppercase tracking-wider mb-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <Ticket className="w-3.5 h-3.5" />
            <span>Tonight's Pick • {candidates.length} Suggestions</span>
          </div>
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-white">
            What Should You Watch Tonight?
          </h2>
          <p className="text-xs sm:text-sm text-zinc-400 mt-0.5">
            Filter by mood and language, then spin for an instant recommendation.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRoll}
          disabled={isSpinning}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full font-bold text-sm bg-white hover:bg-zinc-200 text-black transition-all disabled:opacity-75 shrink-0"
        >
          <RotateCw className={`w-4 h-4 ${isSpinning ? 'animate-spin' : ''}`} />
          <span>{isSpinning ? 'Picking...' : 'Spin Tonight’s Pick'}</span>
        </button>
      </div>

      {/* Mood Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-3 scrollbar-none">
        {DAILY_MOODS.map((mood) => (
          <button
            type="button"
            key={mood.id}
            onClick={() => setSelectedMood(mood.id)}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all border ${
              selectedMood === mood.id
                ? 'bg-white text-black border-white font-bold'
                : 'bg-mono-950 text-zinc-400 border-mono-700 hover:border-zinc-500 hover:text-white'
            }`}
          >
            <span>{mood.emoji}</span>
            <span>{mood.label}</span>
          </button>
        ))}
      </div>

      {/* Language Filter inside Daily Picker */}
      <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-5 scrollbar-none">
        <span className="text-[11px] font-mono font-semibold uppercase text-zinc-500 shrink-0">
          Language:
        </span>
        {LANGUAGES.map((lang) => (
          <button
            type="button"
            key={lang.id}
            onClick={() => setSelectedLanguage(lang.id)}
            className={`px-3 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap transition-all border ${
              selectedLanguage === lang.id
                ? 'bg-white text-black border-white font-bold'
                : 'bg-mono-950 text-zinc-400 border-mono-800 hover:border-zinc-600 hover:text-white'
            }`}
          >
            {lang.id === 'all' ? 'All' : lang.id}
          </button>
        ))}
      </div>

      {/* Selected Card */}
      <div className="rounded-2xl bg-mono-950 border border-mono-800 p-4 sm:p-6 flex flex-col sm:flex-row gap-6 items-center">
        <div 
          onClick={() => onSelectRelease(currentPick)}
          className="relative w-40 aspect-[2/3] rounded-xl overflow-hidden shadow-lg shrink-0 cursor-pointer group bg-mono-900"
        >
          <img
            src={currentPick.poster}
            alt={currentPick.title}
            referrerPolicy="no-referrer"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = `https://placehold.co/600x900/111113/fafafa?text=${encodeURIComponent(currentPick.title)}`;
            }}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <span className="absolute top-2 left-2 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase bg-black/80 text-white border border-white/15">
            {currentPick.platformName}
          </span>
        </div>

        <div className="flex-1 space-y-3 text-center sm:text-left">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 text-xs font-mono">
            <span className="px-2.5 py-0.5 rounded-full bg-mono-900 border border-mono-700 text-amber-400 font-bold flex items-center gap-1">
              <Star className="w-3 h-3 fill-current" /> {currentPick.imdbRating}
            </span>
            <span className="text-white font-semibold">{currentPick.primaryLanguage}</span>
            <span className="text-zinc-600">•</span>
            <span className="text-zinc-400">{currentPick.mood}</span>
            <span className="text-zinc-600">•</span>
            <span className="text-zinc-400">{currentPick.releaseDateFormatted}</span>
          </div>

          <h3 
            onClick={() => onSelectRelease(currentPick)}
            className="font-display font-bold text-2xl sm:text-3xl text-white hover:text-zinc-300 transition-colors cursor-pointer"
          >
            {currentPick.title}
          </h3>

          <p className="text-sm text-zinc-300 line-clamp-3 leading-relaxed">
            {currentPick.synopsis}
          </p>

          <div className="flex items-center justify-center sm:justify-start gap-1.5 text-xs text-zinc-400">
            <Volume2 className="w-3.5 h-3.5" />
            <span>Audio: <strong className="text-zinc-200">{currentPick.audioLanguages.join(', ')}</strong></span>
          </div>

          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => onOpenTrailer(currentPick)}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full font-bold text-xs bg-white hover:bg-zinc-200 text-black transition-all"
            >
              <Play className="w-3.5 h-3.5 fill-black" />
              Watch Trailer
            </button>

            <a
              href={currentPick.watchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full font-semibold text-xs bg-mono-900 hover:bg-mono-800 text-white border border-mono-700 transition-all"
            >
              <span>Stream on {currentPick.platformName}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>

            <button
              type="button"
              onClick={() => onToggleWatchlist(currentPick.id)}
              className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-semibold border transition-all ${
                isBookmarked
                  ? 'bg-white text-black border-white font-bold'
                  : 'bg-mono-950 text-zinc-300 border-mono-700 hover:border-white/50'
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
          <p className="text-[11px] font-mono font-semibold uppercase tracking-wider text-zinc-500 mb-2.5">
            More Top Suggestions
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {alternativePicks.map((item) => (
              <button
                type="button"
                key={item.id}
                onClick={() => setCurrentPick(item)}
                className="flex items-center gap-3 p-2 rounded-xl bg-mono-950 hover:bg-mono-850 border border-mono-800 hover:border-zinc-500 text-left transition-all group"
              >
                <img
                  src={item.poster}
                  alt={item.title}
                  referrerPolicy="no-referrer"
                  className="w-11 h-16 rounded-lg object-cover shrink-0 bg-mono-900"
                />
                <div className="min-w-0">
                  <p className="font-display font-bold text-xs text-white truncate">
                    {item.title}
                  </p>
                  <p className="text-[10px] font-mono text-zinc-400 truncate">
                    {item.primaryLanguage} • {item.platformName}
                  </p>
                  <p className="text-[10px] font-mono text-amber-400 font-bold">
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

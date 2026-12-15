import React from 'react';
import { Tag } from 'lucide-react';

export function GenreFilter({
  activeGenre,
  setActiveGenre,
  availableGenres = [],
  totalCount = 0
}) {
  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-4 scrollbar-none">
      <div className="flex items-center gap-1.5 pr-3 border-r border-mono-700 shrink-0 text-zinc-500">
        <Tag className="w-3.5 h-3.5" />
        <span className="text-[11px] font-mono font-semibold uppercase tracking-wider">Genre</span>
      </div>

      <button
        type="button"
        onClick={() => setActiveGenre('all')}
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold shrink-0 transition-all border ${
          activeGenre === 'all'
            ? 'bg-white text-black border-white font-bold'
            : 'bg-mono-900 text-zinc-400 border-mono-700 hover:border-zinc-500 hover:text-white'
        }`}
      >
        <span>All Genres</span>
        <span className="font-mono text-[10px] opacity-70">{totalCount}</span>
      </button>

      {availableGenres.slice(0, 14).map((genre) => {
        const isActive = activeGenre === genre.id;
        return (
          <button
            type="button"
            key={genre.id}
            onClick={() => setActiveGenre(genre.id)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold shrink-0 transition-all border ${
              isActive
                ? 'bg-white text-black border-white font-bold'
                : 'bg-mono-900 text-zinc-400 border-mono-700 hover:border-zinc-500 hover:text-white'
            }`}
          >
            <span>{genre.label}</span>
            <span className="font-mono text-[10px] opacity-70">{genre.count}</span>
          </button>
        );
      })}
    </div>
  );
}

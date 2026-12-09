import React from 'react';
import { Languages } from 'lucide-react';
import { LANGUAGES } from '../data/releasesData';

export function LanguageFilter({ activeLanguage, setActiveLanguage, getLanguageCount }) {
  return (
    <div className="w-full mb-3.5">
      <div className="flex items-center gap-2 mb-2">
        <Languages className="w-3.5 h-3.5 text-zinc-400" />
        <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-zinc-500">
          Language
        </span>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {LANGUAGES.map((lang) => {
          const isActive = activeLanguage === lang.id;
          const count = getLanguageCount ? getLanguageCount(lang.id) : null;

          return (
            <button
              type="button"
              key={lang.id}
              onClick={() => setActiveLanguage(lang.id)}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all shrink-0 border ${
                isActive
                  ? 'bg-white text-black border-white font-bold'
                  : 'bg-mono-900 text-zinc-400 border-mono-700 hover:border-zinc-500 hover:text-white'
              }`}
            >
              <span>{lang.label}</span>
              {typeof count === 'number' && (
                <span className={`font-mono px-1.5 py-0.2 rounded-full text-[10px] ${
                  isActive ? 'bg-black/10 text-black' : 'bg-mono-950 text-zinc-500'
                }`}>
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

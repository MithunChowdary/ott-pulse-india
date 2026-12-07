import React from 'react';
import { Languages } from 'lucide-react';
import { LANGUAGES } from '../data/releasesData';

export function LanguageFilter({ activeLanguage, setActiveLanguage, getLanguageCount }) {
  return (
    <div className="w-full mb-4">
      <div className="flex items-center gap-2 mb-2.5">
        <Languages className="w-4 h-4 text-saffron-500" />
        <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-ink-500 dark:text-paper-300">
          Language Edition
        </span>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {LANGUAGES.map((lang) => {
          const isActive = activeLanguage === lang.id;
          const count = getLanguageCount ? getLanguageCount(lang.id) : null;

          return (
            <button
              key={lang.id}
              onClick={() => setActiveLanguage(lang.id)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-bold transition-all shrink-0 border ${
                isActive
                  ? 'bg-saffron-500 text-white border-saffron-500 shadow-sm shadow-saffron-500/25'
                  : 'bg-white dark:bg-obsidian-900 text-ink-700 dark:text-paper-200 border-paper-200 dark:border-obsidian-800 hover:border-saffron-500/50'
              }`}
            >
              <span>{lang.label}</span>
              {typeof count === 'number' && (
                <span className={`font-mono px-1.5 py-0.2 rounded-full text-[10px] ${
                  isActive ? 'bg-white/25 text-white' : 'bg-paper-100 dark:bg-obsidian-800 text-ink-500 dark:text-paper-300'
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

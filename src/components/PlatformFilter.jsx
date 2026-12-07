import React from 'react';
import { Tv2 } from 'lucide-react';
import { PLATFORMS } from '../data/platformsData';

export function PlatformFilter({ activePlatform, setActivePlatform, getPlatformCount }) {
  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-6 scrollbar-none">
      <div className="flex items-center gap-1.5 pr-3 border-r border-paper-200 dark:border-obsidian-800 shrink-0 text-ink-500 dark:text-paper-300">
        <Tv2 className="w-3.5 h-3.5 text-peacock-600 dark:text-peacock-400" />
        <span className="text-[11px] font-mono font-bold uppercase tracking-wider">Platform</span>
      </div>

      {PLATFORMS.map((platform) => {
        const isActive = activePlatform === platform.id;
        const count = getPlatformCount ? getPlatformCount(platform.id) : null;

        return (
          <button
            key={platform.id}
            onClick={() => setActivePlatform(platform.id)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold shrink-0 transition-all border ${
              isActive
                ? 'bg-ink-900 dark:bg-paper-100 text-white dark:text-ink-950 border-ink-900 dark:border-paper-100 shadow-sm'
                : 'bg-white dark:bg-obsidian-900 text-ink-700 dark:text-paper-300 border-paper-200 dark:border-obsidian-800 hover:border-ink-400'
            }`}
          >
            {platform.id !== 'all' && (
              <span 
                className="w-2 h-2 rounded-full" 
                style={{ backgroundColor: platform.color === '#FFFFFF' ? '#71717A' : platform.color }} 
              />
            )}
            <span>{platform.name}</span>
            {typeof count === 'number' && (
              <span className="font-mono text-[10px] opacity-70">
                {count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

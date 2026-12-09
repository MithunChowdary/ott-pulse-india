import React from 'react';
import { Tv2 } from 'lucide-react';
import { PLATFORMS } from '../data/platformsData';

export function PlatformFilter({ activePlatform, setActivePlatform, getPlatformCount }) {
  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-6 scrollbar-none">
      <div className="flex items-center gap-1.5 pr-3 border-r border-mono-700 shrink-0 text-zinc-500">
        <Tv2 className="w-3.5 h-3.5" />
        <span className="text-[11px] font-mono font-semibold uppercase tracking-wider">Platform</span>
      </div>

      {PLATFORMS.map((platform) => {
        const isActive = activePlatform === platform.id;
        const count = getPlatformCount ? getPlatformCount(platform.id) : null;

        return (
          <button
            type="button"
            key={platform.id}
            onClick={() => setActivePlatform(platform.id)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold shrink-0 transition-all border ${
              isActive
                ? 'bg-white text-black border-white font-bold'
                : 'bg-mono-900 text-zinc-400 border-mono-700 hover:border-zinc-500 hover:text-white'
            }`}
          >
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

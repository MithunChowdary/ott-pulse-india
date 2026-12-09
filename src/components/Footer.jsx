import React from 'react';
import { 
  Clapperboard, 
  Coffee,
  ExternalLink,
  Sparkles
} from 'lucide-react';
import { BUY_ME_A_COFFEE_URL } from '../config/support';

export function Footer({ 
  onSelectLanguage, 
  onOpenDailySuggestion 
}) {
  return (
    <footer className="w-full bg-mono-950 border-t border-mono-800 mt-16 pt-12 pb-8 text-zinc-400 text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        
        {/* Support Callout */}
        <div className="rounded-2xl bg-mono-900 border border-mono-700 p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-1.5 text-center md:text-left">
            <div className="flex items-center justify-center md:justify-start gap-2 text-zinc-200 font-mono font-semibold text-xs uppercase tracking-wider">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-400" />
              </span>
              Independent Project
            </div>
            <h3 className="font-display font-bold text-xl sm:text-2xl text-white">
              Enjoying Clean, Ad-Free OTT Tracking?
            </h3>
            <p className="text-xs sm:text-sm text-zinc-400 max-w-xl">
              OTT Pulse India stays free with zero popups. If this helps you discover your weekend watch faster, consider buying me a coffee!
            </p>
          </div>

          <div className="flex items-center shrink-0">
            <a
              href={BUY_ME_A_COFFEE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2.5 px-6 py-3.5 rounded-full font-bold text-xs sm:text-sm bg-white hover:bg-zinc-200 text-black transition-all shadow-lg"
            >
              <Coffee className="w-4 h-4 text-black" />
              <span>Buy Me a Coffee</span>
              <ExternalLink className="w-3.5 h-3.5 text-zinc-600" />
            </a>
          </div>
        </div>

        {/* Footer Links */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 pt-2">
          <div className="col-span-2 md:col-span-1 space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-white text-black flex items-center justify-center">
                <Clapperboard className="w-4 h-4" />
              </div>
              <span className="font-display font-bold text-lg text-white">
                OTTPULSE
              </span>
            </div>
            <p className="text-xs leading-relaxed text-zinc-500">
              Minimalist live Indian OTT calendar and curated recommendation engine.
            </p>
          </div>

          <div className="space-y-2.5">
            <h4 className="font-mono font-semibold text-[11px] uppercase tracking-wider text-white">
              Languages
            </h4>
            <ul className="space-y-2">
              {['Telugu', 'Hindi', 'Tamil', 'Kannada', 'English', 'Malayalam'].map((lang) => (
                <li key={lang}>
                  <button
                    type="button"
                    onClick={() => onSelectLanguage(lang)}
                    className="hover:text-white transition-colors"
                  >
                    {lang} Releases
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2.5">
            <h4 className="font-mono font-semibold text-[11px] uppercase tracking-wider text-white">
              Platforms
            </h4>
            <ul className="space-y-2">
              <li><a href="https://netflix.com" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">Netflix India</a></li>
              <li><a href="https://primevideo.com" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">Prime Video</a></li>
              <li><a href="https://hotstar.com" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">JioHotstar</a></li>
              <li><a href="https://aha.video" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">Aha Video</a></li>
              <li><a href="https://sonyliv.com" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">SonyLIV</a></li>
              <li><a href="https://zee5.com" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">ZEE5</a></li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h4 className="font-mono font-semibold text-[11px] uppercase tracking-wider text-white">
              Features
            </h4>
            <ul className="space-y-2">
              <li>
                <button type="button" onClick={onOpenDailySuggestion} className="hover:text-white transition-colors flex items-center gap-1">
                  <Sparkles className="w-3 h-3" />
                  <span>Tonight's Watch Picker</span>
                </button>
              </li>
              <li><span>Daily Live OTT Sync</span></li>
              <li><span>Upcoming Series 2026-2027</span></li>
              <li><span>Audio Dubbing Finder</span></li>
            </ul>
          </div>
        </div>

        <div className="pt-6 border-t border-mono-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-zinc-500">
          <p>© {new Date().getFullYear()} OTT Pulse India • Auto-synced daily.</p>
          <p className="font-mono">Minimal Monochrome Edition</p>
        </div>

      </div>
    </footer>
  );
}

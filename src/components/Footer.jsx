import React from 'react';
import { 
  Clapperboard, 
  Send, 
  Share2, 
  Heart, 
  Sparkles
} from 'lucide-react';

export function Footer({ 
  onSelectLanguage, 
  onOpenDailySuggestion 
}) {
  return (
    <footer className="w-full bg-paper-100 dark:bg-obsidian-900 border-t border-paper-200 dark:border-obsidian-800 mt-16 pt-12 pb-8 text-ink-500 dark:text-paper-300 text-xs transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        
        {/* Community Callout */}
        <div className="rounded-[2rem] bg-ink-950 dark:bg-obsidian-950 text-paper-50 p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
          <div className="space-y-1.5 text-center md:text-left">
            <div className="flex items-center justify-center md:justify-start gap-2 text-saffron-400 font-mono font-bold text-xs uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-saffron-400 animate-ping" />
              Daily Midnight Drop Alerts
            </div>
            <h3 className="font-display font-black text-xl sm:text-2xl text-white">
              Never Miss a Telugu, Hindi, Tamil or Kannada OTT Drop
            </h3>
            <p className="text-xs sm:text-sm text-paper-300 max-w-xl">
              Instant updates whenever new movies and series stream on Netflix, Prime Video, JioHotstar, Aha, SonyLIV & ZEE5.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href="https://whatsapp.com"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-5 py-3 rounded-full font-bold text-xs sm:text-sm bg-peacock-500 hover:bg-peacock-600 text-white shadow-lg transition-all"
            >
              <Share2 className="w-4 h-4" />
              <span>WhatsApp Alerts</span>
            </a>

            <a
              href="https://telegram.org"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-5 py-3 rounded-full font-bold text-xs sm:text-sm bg-saffron-500 hover:bg-saffron-600 text-white shadow-lg transition-all"
            >
              <Send className="w-4 h-4" />
              <span>Telegram Channel</span>
            </a>
          </div>
        </div>

        {/* Footer Links */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 pt-2">
          <div className="col-span-2 md:col-span-1 space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-saffron-500 flex items-center justify-center text-white">
                <Clapperboard className="w-4 h-4" />
              </div>
              <span className="font-display font-black text-lg text-ink-950 dark:text-paper-50">
                OTT <span className="italic text-saffron-500">Pulse</span>
              </span>
            </div>
            <p className="text-xs leading-relaxed">
              Live daily Indian OTT calendar and curated recommendation engine across 5+ major languages.
            </p>
          </div>

          <div className="space-y-2.5">
            <h4 className="font-mono font-bold text-[11px] uppercase tracking-wider text-ink-950 dark:text-paper-100">
              Languages
            </h4>
            <ul className="space-y-2">
              {['Telugu', 'Hindi', 'Tamil', 'Kannada', 'English', 'Malayalam'].map((lang) => (
                <li key={lang}>
                  <button
                    onClick={() => onSelectLanguage(lang)}
                    className="hover:text-saffron-500 transition-colors font-medium"
                  >
                    {lang} Releases
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2.5">
            <h4 className="font-mono font-bold text-[11px] uppercase tracking-wider text-ink-950 dark:text-paper-100">
              Platforms
            </h4>
            <ul className="space-y-2">
              <li><a href="https://netflix.com" target="_blank" rel="noopener noreferrer" className="hover:text-saffron-500 transition-colors">Netflix India</a></li>
              <li><a href="https://primevideo.com" target="_blank" rel="noopener noreferrer" className="hover:text-saffron-500 transition-colors">Prime Video</a></li>
              <li><a href="https://hotstar.com" target="_blank" rel="noopener noreferrer" className="hover:text-saffron-500 transition-colors">JioHotstar</a></li>
              <li><a href="https://aha.video" target="_blank" rel="noopener noreferrer" className="hover:text-saffron-500 transition-colors">Aha Video</a></li>
              <li><a href="https://sonyliv.com" target="_blank" rel="noopener noreferrer" className="hover:text-saffron-500 transition-colors">SonyLIV</a></li>
              <li><a href="https://zee5.com" target="_blank" rel="noopener noreferrer" className="hover:text-saffron-500 transition-colors">ZEE5</a></li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h4 className="font-mono font-bold text-[11px] uppercase tracking-wider text-ink-950 dark:text-paper-100">
              Features
            </h4>
            <ul className="space-y-2">
              <li>
                <button onClick={onOpenDailySuggestion} className="hover:text-saffron-500 transition-colors flex items-center gap-1 font-medium">
                  <Sparkles className="w-3 h-3 text-saffron-500" />
                  <span>Tonight's Watch Picker</span>
                </button>
              </li>
              <li><span>Daily Live OTT Scraper</span></li>
              <li><span>Upcoming Series 2026-2027</span></li>
              <li><span>Audio Dubbing Finder</span></li>
            </ul>
          </div>
        </div>

        <div className="pt-6 border-t border-paper-200 dark:border-obsidian-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px]">
          <p>© {new Date().getFullYear()} OTT Pulse India • Auto-synced daily.</p>
          <p className="flex items-center gap-1">
            Crafted with <Heart className="w-3.5 h-3.5 text-saffron-500 fill-saffron-500 inline" /> for Indian Cinema & Series Fans.
          </p>
        </div>

      </div>
    </footer>
  );
}

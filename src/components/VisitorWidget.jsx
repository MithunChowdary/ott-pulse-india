import React, { useState, useEffect } from 'react';
import { ArrowUpRight } from 'lucide-react';

export function VisitorWidget({ totalReleases = 0, upcomingCount = 0 }) {
  const [totalVisitors, setTotalVisitors] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    async function trackVisit() {
      try {
        const alreadyCounted = sessionStorage.getItem('ott_pulse_visit_counted');
        const endpoint = alreadyCounted
          ? 'https://abacus.jasoncameron.dev/get/ott-pulse-india/visits'
          : 'https://abacus.jasoncameron.dev/hit/ott-pulse-india/visits';

        const res = await fetch(endpoint);
        if (res.ok) {
          const data = await res.json();
          if (mounted && typeof data.value === 'number') {
            setTotalVisitors(data.value);
            if (!alreadyCounted) {
              sessionStorage.setItem('ott_pulse_visit_counted', '1');
            }
          }
        }
      } catch {
        // Silent fallback if counter service is unreachable
      } finally {
        if (mounted) setIsLoading(false);
      }
    }
    trackVisit();
    return () => {
      mounted = false;
    };
  }, []);

  // Sparkline points forming a sleek upward analytics curve matching the dark monochrome widget
  const sparkPoints = '0,44 18,41 36,48 54,32 72,38 90,46 108,42 126,39 144,53 162,36 180,26 198,42 216,38 234,27 252,22 270,38 288,33';
  const fillPolygon = `${sparkPoints} 288,68 0,68`;

  return (
    <div className="rounded-2xl bg-mono-900 border border-mono-700/80 p-5 flex flex-col justify-between shadow-2xl h-full">
      {/* Top Status Row */}
      <div>
        <div className="flex items-center justify-between gap-2 mb-4">
          <div className="inline-flex items-center gap-2">
            <span className="relative flex h-3 w-3 items-center justify-center">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-65" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
            </span>
            <span className="text-xs font-medium text-zinc-200">live</span>
          </div>

          <span className="text-xs font-mono text-zinc-400">
            Total
          </span>
        </div>

        {/* Big Visitor Counter */}
        <div className="flex items-baseline gap-2.5 mb-2">
          <span className="font-display font-bold text-4xl sm:text-5xl tracking-tight text-white tabular-nums">
            {isLoading
              ? '...'
              : totalVisitors !== null
                ? totalVisitors.toLocaleString('en-IN')
                : '—'}
          </span>
          <span className="text-[11px] font-mono font-semibold uppercase tracking-widest text-zinc-500">
            VISITORS
          </span>
        </div>
      </div>

      {/* Dotted Yellow Sparkline Chart */}
      <div className="relative my-3">
        <svg
          viewBox="0 0 288 68"
          className="w-full h-16 overflow-visible"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <pattern
              id="visitor-dots"
              x="0"
              y="0"
              width="6"
              height="6"
              patternUnits="userSpaceOnUse"
            >
              <rect x="0" y="0" width="2.2" height="2.2" rx="0.5" fill="#F59E0B" fillOpacity="0.45" />
            </pattern>
            <linearGradient id="visitor-fade" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#F59E0B" stopOpacity="0.1" />
            </linearGradient>
            <mask id="visitor-mask">
              <polygon points={fillPolygon} fill="url(#visitor-fade)" />
            </mask>
          </defs>

          {/* Halftone dotted fill under curve */}
          <rect
            x="0"
            y="0"
            width="288"
            height="68"
            fill="url(#visitor-dots)"
            mask="url(#visitor-mask)"
          />

          {/* Crisp amber sparkline */}
          <polyline
            fill="none"
            stroke="#FBBF24"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={sparkPoints}
          />
        </svg>

        <div className="flex items-center justify-between text-[11px] font-mono text-zinc-500 mt-1">
          <span className="inline-flex items-center gap-1 text-zinc-400">
            All-time traffic <ArrowUpRight className="w-3 h-3" />
          </span>
          <span className="text-zinc-500">
            {totalReleases} titles • {upcomingCount} soon
          </span>
        </div>
      </div>

      {/* Minimal Monochrome Stats Strip */}
      <div className="pt-3 mt-1 border-t border-mono-800 grid grid-cols-2 gap-2 text-xs">
        <div className="rounded-xl bg-mono-950 border border-mono-800 px-3 py-2">
          <p className="text-[10px] font-mono uppercase text-zinc-500">Catalog</p>
          <p className="font-display font-bold text-base text-white">{totalReleases} Titles</p>
        </div>
        <div className="rounded-xl bg-mono-950 border border-mono-800 px-3 py-2">
          <p className="text-[10px] font-mono uppercase text-zinc-500 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Dropping Soon
          </p>
          <p className="font-display font-bold text-base text-white">{upcomingCount} New</p>
        </div>
      </div>
    </div>
  );
}

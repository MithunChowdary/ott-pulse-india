import React from 'react';
import { 
  Zap, 
  Calendar, 
  Tv, 
  History, 
  Sparkles,
  Layers,
  Clock
} from 'lucide-react';

export function ViewTabs({ activeTab, setActiveTab, counts }) {
  const tabs = [
    { id: 'upcoming', label: 'Upcoming Releases', icon: Clock, count: counts.upcoming, liveDot: true },
    { id: 'next_day', label: 'Next Day / Soon', icon: Zap, count: counts.next_day },
    { id: 'next_week', label: 'Next Week', icon: Calendar, count: counts.next_week },
    { id: 'upcoming_series', label: 'Web Series', icon: Tv, count: counts.upcoming_series },
    { id: 'last_month', label: 'Recent / Last Month', icon: History, count: counts.last_month },
    { id: 'daily_pick', label: 'Daily Suggestions', icon: Sparkles, count: counts.daily_pick },
    { id: 'all', label: 'All Releases', icon: Layers, count: counts.all }
  ];

  return (
    <div className="w-full mb-5">
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              type="button"
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold shrink-0 transition-all border ${
                isActive
                  ? 'bg-white text-black border-white font-bold'
                  : 'bg-mono-900 text-zinc-400 border-mono-700 hover:border-zinc-500 hover:text-white'
              }`}
            >
              {tab.liveDot ? (
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                </span>
              ) : (
                <Icon className="w-3.5 h-3.5" />
              )}
              <span>{tab.label}</span>
              <span className={`font-mono text-[11px] px-2 py-0.2 rounded-full ${
                isActive
                  ? 'bg-black/10 text-black'
                  : 'bg-mono-950 text-zinc-400 border border-mono-800'
              }`}>
                {tab.count ?? 0}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

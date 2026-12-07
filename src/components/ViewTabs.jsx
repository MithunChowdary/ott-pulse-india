import React from 'react';
import { 
  Zap, 
  Calendar, 
  Tv, 
  History, 
  Sparkles,
  Layers
} from 'lucide-react';

export function ViewTabs({ activeTab, setActiveTab, counts }) {
  const tabs = [
    { id: 'all', label: 'All Releases', icon: Layers, count: counts.all },
    { id: 'next_day', label: 'Next Day / Soon', icon: Zap, count: counts.next_day, tag: 'LIVE' },
    { id: 'next_week', label: 'Next Week', icon: Calendar, count: counts.next_week },
    { id: 'upcoming_series', label: 'Web Series', icon: Tv, count: counts.upcoming_series },
    { id: 'last_month', label: 'Recent / Last Month', icon: History, count: counts.last_month },
    { id: 'daily_pick', label: 'Daily Suggestions', icon: Sparkles, count: counts.daily_pick }
  ];

  return (
    <div className="w-full mb-6">
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold shrink-0 transition-all border ${
                isActive
                  ? 'bg-ink-950 dark:bg-saffron-500 text-paper-50 dark:text-white border-ink-950 dark:border-saffron-500 shadow-md'
                  : 'bg-white dark:bg-obsidian-900 text-ink-700 dark:text-paper-200 border-paper-200 dark:border-obsidian-800 hover:border-saffron-500/60'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-saffron-400 dark:text-white' : 'text-saffron-500'}`} />
              <span>{tab.label}</span>
              {tab.tag && (
                <span className="px-1.5 py-0.5 text-[9px] font-mono font-bold rounded bg-peacock-500 text-white">
                  {tab.tag}
                </span>
              )}
              <span className={`font-mono text-[11px] px-2 py-0.5 rounded-full ${
                isActive
                  ? 'bg-white/15 text-white'
                  : 'bg-paper-100 dark:bg-obsidian-800 text-ink-500 dark:text-paper-300'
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

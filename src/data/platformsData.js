export const PLATFORMS = [
  {
    id: 'all',
    name: 'All Platforms',
    shortName: 'All',
    color: '#64748B',
    bgColor: 'bg-slate-800/80',
    borderColor: 'border-slate-700',
    badgeClass: 'bg-slate-800 text-slate-200 border-slate-700'
  },
  {
    id: 'netflix',
    name: 'Netflix',
    shortName: 'Netflix',
    color: '#E50914',
    bgColor: 'bg-[#E50914]',
    textColor: 'text-[#E50914]',
    borderColor: 'border-red-600/40',
    badgeClass: 'bg-red-950/70 text-red-400 border-red-500/30'
  },
  {
    id: 'prime',
    name: 'Prime Video',
    shortName: 'Prime',
    color: '#00A8E1',
    bgColor: 'bg-[#00A8E1]',
    textColor: 'text-[#00A8E1]',
    borderColor: 'border-sky-500/40',
    badgeClass: 'bg-sky-950/70 text-sky-400 border-sky-500/30'
  },
  {
    id: 'hotstar',
    name: 'JioHotstar',
    shortName: 'Hotstar',
    color: '#1A64DB',
    bgColor: 'bg-[#1A64DB]',
    textColor: 'text-[#1A64DB]',
    borderColor: 'border-blue-500/40',
    badgeClass: 'bg-blue-950/70 text-blue-400 border-blue-500/30'
  },
  {
    id: 'zee5',
    name: 'ZEE5',
    shortName: 'ZEE5',
    color: '#9333EA',
    bgColor: 'bg-[#9333EA]',
    textColor: 'text-[#9333EA]',
    borderColor: 'border-purple-500/40',
    badgeClass: 'bg-purple-950/70 text-purple-400 border-purple-500/30'
  },
  {
    id: 'sonyliv',
    name: 'Sony LIV',
    shortName: 'SonyLIV',
    color: '#0047FF',
    bgColor: 'bg-[#0047FF]',
    textColor: 'text-[#0047FF]',
    borderColor: 'border-indigo-500/40',
    badgeClass: 'bg-indigo-950/70 text-indigo-400 border-indigo-500/30'
  },
  {
    id: 'aha',
    name: 'Aha Video',
    shortName: 'Aha',
    color: '#FF5722',
    bgColor: 'bg-[#FF5722]',
    textColor: 'text-[#FF5722]',
    borderColor: 'border-orange-500/40',
    badgeClass: 'bg-orange-950/70 text-orange-400 border-orange-500/30'
  },
  {
    id: 'sunnxt',
    name: 'Sun NXT',
    shortName: 'Sun NXT',
    color: '#F59E0B',
    bgColor: 'bg-amber-500',
    textColor: 'text-amber-400',
    borderColor: 'border-amber-500/40',
    badgeClass: 'bg-amber-950/70 text-amber-400 border-amber-500/30'
  },
  {
    id: 'hoichoi',
    name: 'Hoichoi',
    shortName: 'Hoichoi',
    color: '#EF4444',
    bgColor: 'bg-red-600',
    textColor: 'text-red-400',
    borderColor: 'border-red-500/40',
    badgeClass: 'bg-red-950/70 text-red-400 border-red-500/30'
  },
  {
    id: 'manoramamax',
    name: 'ManoramaMAX',
    shortName: 'Manorama',
    color: '#FBBF24',
    bgColor: 'bg-yellow-500',
    textColor: 'text-yellow-400',
    borderColor: 'border-yellow-500/40',
    badgeClass: 'bg-yellow-950/70 text-yellow-400 border-yellow-500/30'
  },
  {
    id: 'etvwin',
    name: 'ETV Win',
    shortName: 'ETV Win',
    color: '#EF4444',
    bgColor: 'bg-red-500',
    textColor: 'text-red-400',
    borderColor: 'border-red-500/40',
    badgeClass: 'bg-red-950/70 text-red-400 border-red-500/30'
  },
  {
    id: 'mxplayer',
    name: 'MX Player',
    shortName: 'MX Player',
    color: '#38BDF8',
    bgColor: 'bg-sky-500',
    textColor: 'text-sky-400',
    borderColor: 'border-sky-500/40',
    badgeClass: 'bg-sky-950/70 text-sky-400 border-sky-500/30'
  },
  {
    id: 'lionsgate',
    name: 'Lionsgate Play',
    shortName: 'Lionsgate',
    color: '#FACC15',
    bgColor: 'bg-yellow-400',
    textColor: 'text-yellow-300',
    borderColor: 'border-yellow-500/40',
    badgeClass: 'bg-yellow-950/70 text-yellow-300 border-yellow-500/30'
  },
  {
    id: 'apple',
    name: 'Apple TV+',
    shortName: 'Apple TV',
    color: '#FFFFFF',
    bgColor: 'bg-slate-200 text-slate-900',
    textColor: 'text-slate-100',
    borderColor: 'border-slate-400/40',
    badgeClass: 'bg-slate-800 text-slate-100 border-slate-600'
  },
  {
    id: 'other',
    name: 'Other OTTs',
    shortName: 'Other',
    color: '#A1A1AA',
    bgColor: 'bg-zinc-700',
    textColor: 'text-zinc-300',
    borderColor: 'border-zinc-600/40',
    badgeClass: 'bg-zinc-900 text-zinc-300 border-zinc-700'
  }
];

export const KNOWN_PLATFORM_IDS = new Set(
  PLATFORMS.filter(p => p.id !== 'all' && p.id !== 'other').map(p => p.id)
);

export const getPlatformMeta = (platformId) => {
  return PLATFORMS.find(p => p.id === platformId) || PLATFORMS[PLATFORMS.length - 1];
};

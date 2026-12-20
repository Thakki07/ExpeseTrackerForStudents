import { Bell, Menu, RefreshCw, Sparkles } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { monthLabel } from '../lib/format';
import { useApp } from '../context/AppContext';

const pageCopy = {
  '/': ['Good to see you', 'Here is your money overview for'],
  '/transactions': ['Transactions', 'Every rupee, accounted for.'],
  '/budgets': ['Your budgets', 'Give every rupee a purpose.'],
  '/ai-coach': ['Your AI money coach', 'Smarter habits start with better insights.']
};

export default function Header({ onMenuClick }) {
  const { pathname } = useLocation();
  const { month, refresh, refreshing, apiOnline } = useApp();
  const [title, subtitle] = pageCopy[pathname] || ['StudentSpend', 'Your personal money space.'];
  return (
    <header className="topbar">
      <div className="flex min-w-0 items-center gap-3">
        <button className="icon-button lg:hidden" onClick={onMenuClick} aria-label="Open menu"><Menu size={20} /></button>
        <div className="min-w-0">
          <h1 className="font-display text-[19px] font-extrabold tracking-[-0.7px] text-ink sm:text-[21px]">{title}</h1>
          <p className="mt-0.5 truncate text-[11px] text-muted sm:text-xs">{pathname === '/' ? `${subtitle} ${monthLabel(month)}.` : subtitle}</p>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <div className="hidden items-center gap-2 rounded-full border border-line bg-white px-3 py-2 text-[11px] font-semibold text-[#66746b] sm:flex"><span className={`h-1.5 w-1.5 rounded-full ${apiOnline ? 'bg-emerald-500' : 'bg-rose-400'}`} />{apiOnline ? 'Synced' : 'Offline'}</div>
        <button className="icon-button" onClick={() => refresh(true)} title="Refresh data" aria-label="Refresh data"><RefreshCw size={17} className={refreshing ? 'animate-spin' : ''} /></button>
        <button className="icon-button relative" title="Notifications" aria-label="Notifications"><Bell size={17} /><span className="absolute right-[7px] top-[7px] h-1.5 w-1.5 rounded-full bg-[#e79a58] ring-2 ring-white" /></button>
        <div className="hidden h-9 w-9 items-center justify-center rounded-full bg-[#e7f1ea] text-xs font-bold text-forest sm:flex">ST</div>
      </div>
    </header>
  );
}

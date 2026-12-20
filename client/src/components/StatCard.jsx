import { ArrowDownRight, ArrowUpRight } from 'lucide-react';

export default function StatCard({ label, value, icon: Icon, tone = 'green', note, trend, prefix = '' }) {
  const tones = {
    green: 'bg-[#eaf4ed] text-[#2c7354]',
    orange: 'bg-[#fff2e6] text-[#c77a36]',
    blue: 'bg-[#ebf1fb] text-[#5d7db1]',
    purple: 'bg-[#f1edfb] text-[#8770bd]'
  };
  return (
    <div className="stat-card">
      <div className="flex items-start justify-between gap-2"><p className="text-[11px] font-semibold text-muted sm:text-xs">{label}</p><span className={`flex h-9 w-9 items-center justify-center rounded-xl ${tones[tone]}`}><Icon size={17} strokeWidth={1.9} /></span></div>
      <p className="mt-4 font-display text-[23px] font-extrabold tracking-[-1.1px] text-ink sm:text-[25px]">{prefix}{value}</p>
      <div className="mt-2 flex items-center gap-1.5 text-[10px] text-muted">{trend !== undefined && <span className={`inline-flex items-center gap-0.5 font-bold ${trend >= 0 ? 'text-[#3d8a63]' : 'text-[#d17d4c]'}`}>{trend >= 0 ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}{Math.abs(trend)}%</span>}<span>{note}</span></div>
    </div>
  );
}

import { NavLink } from 'react-router-dom';
import { Wallet, LayoutDashboard, ArrowLeftRight, Target, Sparkles, CircleHelp, Settings, X, Leaf } from 'lucide-react';

const navigation = [
  { label: 'Overview', to: '/', icon: LayoutDashboard, end: true },
  { label: 'Transactions', to: '/transactions', icon: ArrowLeftRight },
  { label: 'My budgets', to: '/budgets', icon: Target },
  { label: 'AI money coach', to: '/ai-coach', icon: Sparkles, accent: true }
];

export default function Sidebar({ mobileOpen, onClose }) {
  return (
    <>
      {mobileOpen && <button className="fixed inset-0 z-40 bg-slate-950/30 backdrop-blur-[2px] lg:hidden" onClick={onClose} aria-label="Close navigation" />}
      <aside className={`sidebar-shell ${mobileOpen ? 'sidebar-open' : ''}`}>
        <div className="flex h-[76px] items-center justify-between px-6">
          <NavLink to="/" onClick={onClose} className="flex items-center gap-3">
            <span className="brand-mark"><Wallet size={19} strokeWidth={2.3} /></span>
            <span className="font-display text-[17px] font-extrabold tracking-[-0.7px] text-ink">student<span className="text-forest">spend</span><span className="ml-1 rounded-md bg-[#eaf4ee] px-1.5 py-0.5 text-[9px] font-bold tracking-[0.5px] text-forest">AI</span></span>
          </NavLink>
          <button onClick={onClose} className="rounded-lg p-2 text-muted hover:bg-slate-100 lg:hidden" aria-label="Close menu"><X size={18} /></button>
        </div>

        <div className="px-4 pt-7">
          <p className="section-eyebrow px-3 pb-3">WORKSPACE</p>
          <nav className="space-y-1">
            {navigation.map(({ label, to, icon: Icon, end, accent }) => (
              <NavLink key={to} to={to} end={end} onClick={onClose} className={({ isActive }) => `nav-link ${isActive ? 'nav-link-active' : ''} ${accent ? 'nav-link-ai' : ''}`}>
                <Icon size={18} strokeWidth={1.9} />
                <span>{label}</span>
                {accent && <span className="ml-auto rounded-full bg-[#e9f3ec] px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-forest">New</span>}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="mt-auto px-4 pb-5">
          <div className="sidebar-tip mb-5">
            <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-white/80 text-forest"><Leaf size={18} /></div>
            <p className="font-display text-[13px] font-bold text-ink">Small steps add up.</p>
            <p className="mt-1 text-[11px] leading-[1.6] text-[#697a70]">A little awareness today can make tomorrow feel lighter.</p>
          </div>
          <p className="section-eyebrow px-3 pb-2">YOUR SPACE</p>
          <button className="nav-link w-full text-left" onClick={() => window.alert('Help centre: Track your transactions, set category budgets and ask the AI coach for guidance.')}><CircleHelp size={17} /><span>Help & support</span></button>
          <div className="mt-4 flex items-center gap-3 border-t border-line px-3 pt-4">
            <div className="avatar-circle">S</div>
            <div className="min-w-0 flex-1"><p className="truncate text-[12px] font-bold text-ink">Student account</p><p className="text-[10px] text-muted">Personal workspace</p></div>
            <Settings size={16} className="text-[#a1aaa4]" />
          </div>
        </div>
      </aside>
    </>
  );
}

import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import { useApp } from '../context/AppContext';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';

function Toast() {
  const { toast, dismissToast } = useApp();
  if (!toast) return null;
  const error = toast.tone === 'error';
  return (
    <div className={`toast ${error ? 'toast-error' : ''}`} role="status">
      {error ? <AlertCircle size={18} /> : <CheckCircle2 size={18} />}
      <span>{toast.message}</span>
      <button onClick={dismissToast} aria-label="Dismiss"><X size={15} /></button>
    </div>
  );
}

export default function Layout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  return (
    <div className="min-h-screen bg-canvas">
      <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
      <div className="main-shell">
        <Header onMenuClick={() => setMobileOpen(true)} />
        <main className="page-content"><Outlet /></main>
        <footer className="page-footer"><span>Made for mindful money habits.</span><span>StudentSpend AI <span className="text-[#a6b0a9]">·</span> Your money, your pace.</span></footer>
      </div>
      <Toast />
    </div>
  );
}

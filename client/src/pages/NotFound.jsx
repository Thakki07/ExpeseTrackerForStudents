import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
export default function NotFound() {
  return <div className="surface-card flex min-h-[360px] flex-col items-center justify-center p-8 text-center"><p className="font-display text-5xl font-extrabold text-[#dce9df]">404</p><h2 className="mt-3 font-display text-xl font-extrabold text-ink">This page wandered off.</h2><p className="mt-2 text-xs text-muted">The page you are looking for does not exist.</p><Link to="/" className="primary-button mt-5"><ArrowLeft size={15} /> Back to overview</Link></div>;
}

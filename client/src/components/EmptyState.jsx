import { Inbox } from 'lucide-react';
export default function EmptyState({ title = 'Nothing here yet', description = 'Your activity will appear here once you add it.' }) {
  return <div className="flex flex-col items-center justify-center px-5 py-10 text-center"><span className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-[#edf4ef] text-forest"><Inbox size={20} /></span><p className="text-[13px] font-bold text-ink">{title}</p><p className="mt-1 max-w-[260px] text-[11px] leading-relaxed text-muted">{description}</p></div>;
}

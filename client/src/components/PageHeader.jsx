export default function PageHeader({ eyebrow, title, description, action }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div><p className="section-eyebrow mb-2">{eyebrow}</p><h2 className="font-display text-[23px] font-extrabold leading-tight tracking-[-1px] text-ink sm:text-[26px]">{title}</h2>{description && <p className="mt-1.5 max-w-2xl text-[12px] leading-relaxed text-muted sm:text-[13px]">{description}</p>}</div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

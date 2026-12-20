import { useEffect, useMemo, useState } from 'react';
import { Target, Plus, Pencil, Sparkles, X, Check } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CATEGORIES, currency, percent, monthLabel } from '../lib/format';
import PageHeader from '../components/PageHeader';
import CategoryIcon from '../components/CategoryIcon';

function BudgetModal({ open, onClose, onSave, budget }) {
  const [category, setCategory] = useState(budget?.category || 'Food');
  const [limit, setLimit] = useState(budget?.limit ? String(budget.limit) : '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) { setCategory(budget?.category || 'Food'); setLimit(budget?.limit ? String(budget.limit) : ''); setError(''); }
  }, [open, budget]);

  if (!open) return null;
  const submit = async (event) => {
    event.preventDefault();
    if (!limit || !Number.isFinite(Number(limit)) || Number(limit) < 0) { setError('Enter a valid budget amount.'); return; }
    setSaving(true);
    try { await onSave({ category, limit: Number(limit) }); onClose(); }
    catch (saveError) { setError(saveError.message); }
    finally { setSaving(false); }
  };
  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}><div className="modal-card max-w-[430px]" role="dialog" aria-modal="true" aria-labelledby="budget-title">
      <div className="flex items-start justify-between border-b border-line px-6 py-5"><div><p className="section-eyebrow mb-1">BUDGET PLANNER</p><h3 id="budget-title" className="font-display text-[19px] font-extrabold text-ink">Set a category limit</h3><p className="mt-1 text-[11px] text-muted">Choose a monthly amount that feels realistic.</p></div><button className="icon-button" onClick={onClose} aria-label="Close"><X size={18} /></button></div>
      <form onSubmit={submit} className="space-y-4 px-6 py-5"><div><label className="field-label" htmlFor="budget-category">Category</label><select className="field-input" id="budget-category" value={category} onChange={(event) => setCategory(event.target.value)}>{CATEGORIES.map((item) => <option key={item}>{item}</option>)}</select></div><div><label className="field-label" htmlFor="budget-limit">Monthly limit (₹)</label><input className="field-input" id="budget-limit" type="number" min="0" step="50" value={limit} onChange={(event) => setLimit(event.target.value)} placeholder="e.g. 2000" />{error && <p className="field-error">{error}</p>}</div><div className="rounded-xl bg-[#f3f7f3] p-3 text-[10px] leading-relaxed text-[#63776a]">Tip: Start with your usual spending, then make small adjustments. A budget should guide you, not make life stressful.</div><div className="flex justify-end gap-2 border-t border-line pt-4"><button type="button" className="secondary-button" onClick={onClose}>Cancel</button><button type="submit" className="primary-button" disabled={saving}>{saving ? 'Saving...' : 'Save budget'}</button></div></form>
    </div></div>
  );
}

export default function Budgets() {
  const { budgets, saveBudget, month, summary, removeBudget } = useApp();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const totalLimit = budgets.reduce((sum, item) => sum + item.limit, 0);
  const totalSpent = budgets.reduce((sum, item) => sum + item.spent, 0);
  const setBudget = (item = null) => { setEditing(item); setModalOpen(true); };
  const close = () => { setModalOpen(false); setEditing(null); };
  const save = async (body) => saveBudget(body);

  const tips = useMemo(() => {
    const overspent = budgets.filter((item) => item.limit > 0 && item.spent > item.limit);
    const nearest = [...budgets].filter((item) => item.limit > 0 && item.spent <= item.limit).sort((a, b) => (b.spent / b.limit) - (a.spent / a.limit))[0];
    if (overspent.length) return `${overspent[0].category} is above its limit. Consider pausing non-essential purchases in this category for now.`;
    if (nearest && nearest.spent / nearest.limit >= 0.7) return `${nearest.category} is using ${percent(nearest.spent, nearest.limit)}% of its budget. Keep an eye on the remaining room.`;
    return 'You are building a useful habit by giving your spending a plan. Keep recording purchases as they happen.';
  }, [budgets]);

  return (
    <>
      <PageHeader eyebrow="PLAN A LITTLE, WORRY LESS" title="Make room for what matters." description={`Your monthly spending limits for ${monthLabel(month)}. Adjust them whenever your priorities change.`} action={<button className="primary-button" onClick={() => setBudget()}><Plus size={16} /> Set a budget</button>} />

      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="mini-stat"><span className="mini-stat-icon bg-[#eaf4ee] text-forest"><Target size={17} /></span><div><p className="text-[10px] text-muted">Total planned</p><p className="mt-0.5 text-[17px] font-extrabold text-ink">{currency(totalLimit)}</p></div></div>
        <div className="mini-stat"><span className="mini-stat-icon bg-[#fff2e6] text-[#c77a36]"><Sparkles size={17} /></span><div><p className="text-[10px] text-muted">Total spent</p><p className="mt-0.5 text-[17px] font-extrabold text-ink">{currency(totalSpent)}</p></div></div>
        <div className="mini-stat"><span className="mini-stat-icon bg-[#edf1fa] text-[#6780b3]"><Check size={17} /></span><div><p className="text-[10px] text-muted">Remaining plan</p><p className={`mt-0.5 text-[17px] font-extrabold ${totalLimit - totalSpent >= 0 ? 'text-forest' : 'text-[#c87b57]'}`}>{currency(totalLimit - totalSpent)}</p></div></div>
      </div>

      <div className="surface-card mb-4 p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3"><div><p className="section-eyebrow">MONTHLY OVERVIEW</p><h3 className="card-title mt-1">Your budget at a glance</h3><p className="mt-1 text-[11px] text-muted">Every category has its own little boundary.</p></div><span className="rounded-xl bg-[#eef5ef] p-2 text-forest"><Target size={18} /></span></div>
        <div className="mt-5 flex items-end justify-between gap-4"><div><p className="font-display text-[27px] font-extrabold tracking-[-1px] text-ink">{percent(totalSpent, totalLimit)}<span className="text-[15px] text-muted">%</span></p><p className="text-[10px] text-muted">of planned budget used</p></div><div className="text-right"><p className="text-[12px] font-bold text-ink">{currency(totalSpent)} <span className="font-normal text-muted">/ {currency(totalLimit)}</span></p><p className="mt-1 text-[10px] text-muted">{summary?.transactionCount || 0} transactions this month</p></div></div>
        <div className="mt-3 h-3 overflow-hidden rounded-full bg-[#edf0ed]"><div className={`h-full rounded-full ${totalSpent > totalLimit ? 'bg-[#d98b67]' : 'bg-[#79ad8b]'}`} style={{ width: `${totalLimit ? Math.min(100, totalSpent / totalLimit * 100) : 0}%` }} /></div>
      </div>

      <div className="mb-3 flex items-center justify-between"><div><p className="section-eyebrow">CATEGORY LIMITS</p><h3 className="card-title mt-1">Your spending boundaries</h3></div><span className="text-[10px] text-muted">{budgets.filter((item) => item.limit > 0).length} of {budgets.length} set</span></div>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {budgets.map((item) => {
          const ratio = item.limit ? item.spent / item.limit * 100 : 0;
          const over = item.limit > 0 && item.spent > item.limit;
          return <div key={item.category} className="surface-card budget-card p-4 sm:p-5">
            <div className="flex items-start gap-3"><CategoryIcon category={item.category} size={17} /><div className="min-w-0 flex-1"><p className="text-[12px] font-bold text-ink">{item.category}</p><p className="mt-0.5 text-[10px] text-muted">{item.limit ? (over ? 'Over your planned limit' : `${currency(item.limit - item.spent)} left to spend`) : 'No monthly limit set'}</p></div><button className="row-action" onClick={() => setBudget(item)} title={`Edit ${item.category} budget`}><Pencil size={14} /></button></div>
            <div className="mt-5 flex items-end justify-between"><p className="text-[17px] font-extrabold text-ink">{currency(item.spent)} <span className="text-[10px] font-medium text-muted">spent</span></p><p className="text-[10px] font-semibold text-muted">{item.limit ? `${Math.round(ratio)}%` : '—'}</p></div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#edf0ed]"><div className={`h-full rounded-full ${over ? 'bg-[#d98b67]' : 'bg-[#83b394]'}`} style={{ width: `${Math.min(100, ratio)}%` }} /></div>
            <div className="mt-3 flex items-center justify-between"><span className="text-[10px] text-muted">Limit: {item.limit ? currency(item.limit) : 'Not set'}</span>{!item.limit ? <button className="text-[10px] font-bold text-forest" onClick={() => setBudget(item)}>Set limit <span aria-hidden>→</span></button> : <span className={`text-[10px] font-bold ${over ? 'text-[#c77a56]' : 'text-forest'}`}>{over ? `${currency(item.spent - item.limit)} over` : 'On track'}</span>}</div>
          </div>;
        })}
      </div>

      <div className="mt-4 flex items-start gap-3 rounded-2xl border border-[#e4eee5] bg-[#f1f7f2] p-4"><span className="rounded-xl bg-white p-2 text-forest"><Sparkles size={16} /></span><div><p className="text-[11px] font-bold text-ink">A small observation</p><p className="mt-1 text-[11px] leading-relaxed text-[#68796e]">{tips}</p></div></div>

      <BudgetModal open={modalOpen} onClose={close} onSave={save} budget={editing} />
    </>
  );
}

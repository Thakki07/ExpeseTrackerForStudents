import { useEffect, useState } from 'react';
import { X, ArrowDownLeft, ArrowUpRight } from 'lucide-react';
import { CATEGORIES } from '../lib/format';

const today = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const blank = { title: '', type: 'expense', amount: '', category: 'Food', date: today, note: '' };

export default function TransactionModal({ open, onClose, onSave, transaction = null }) {
  const [form, setForm] = useState(blank);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setForm(transaction ? { ...blank, ...transaction, amount: String(transaction.amount) } : blank);
      setErrors({});
    }
  }, [open, transaction]);

  if (!open) return null;

  const update = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: '' }));
  };

  async function submit(event) {
    event.preventDefault();
    const nextErrors = {};
    if (!form.title.trim()) nextErrors.title = 'Add a short title.';
    if (!Number.isFinite(Number(form.amount)) || Number(form.amount) <= 0) nextErrors.amount = 'Enter an amount above zero.';
    if (!form.date) nextErrors.date = 'Choose a date.';
    if (Object.keys(nextErrors).length) { setErrors(nextErrors); return; }
    setSaving(true);
    try {
      await onSave({ ...form, amount: Number(form.amount), title: form.title.trim() });
      onClose();
    } catch (error) {
      setErrors(error.details || { form: error.message });
    } finally { setSaving(false); }
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <div className="modal-card" role="dialog" aria-modal="true" aria-labelledby="transaction-modal-title">
        <div className="flex items-start justify-between border-b border-line px-6 py-5">
          <div><p className="section-eyebrow mb-1">MONEY MOVEMENT</p><h3 id="transaction-modal-title" className="font-display text-[19px] font-extrabold tracking-[-.6px] text-ink">{transaction ? 'Edit transaction' : 'Add a transaction'}</h3><p className="mt-1 text-[11px] text-muted">A quick note today makes your money clearer tomorrow.</p></div>
          <button className="icon-button" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </div>
        <form onSubmit={submit} className="space-y-4 px-6 py-5">
          {errors.form && <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs text-rose-600">{errors.form}</p>}
          <div className="grid grid-cols-2 gap-2 rounded-xl bg-[#f4f6f3] p-1">
            <button type="button" onClick={() => update('type', 'expense')} className={`flex items-center justify-center gap-2 rounded-lg py-2.5 text-xs font-bold transition ${form.type === 'expense' ? 'bg-white text-ink shadow-sm' : 'text-muted'}`}><ArrowUpRight size={15} /> Expense</button>
            <button type="button" onClick={() => update('type', 'income')} className={`flex items-center justify-center gap-2 rounded-lg py-2.5 text-xs font-bold transition ${form.type === 'income' ? 'bg-white text-forest shadow-sm' : 'text-muted'}`}><ArrowDownLeft size={15} /> Income</button>
          </div>
          <div><label className="field-label" htmlFor="tx-title">What was it for?</label><input id="tx-title" className="field-input" value={form.title} onChange={(event) => update('title', event.target.value)} placeholder="e.g. Lunch, bus pass, freelance work" maxLength={80} />{errors.title && <p className="field-error">{errors.title}</p>}</div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="field-label" htmlFor="tx-amount">Amount (₹)</label><input id="tx-amount" className="field-input" type="number" min="0.01" step="0.01" value={form.amount} onChange={(event) => update('amount', event.target.value)} placeholder="0.00" />{errors.amount && <p className="field-error">{errors.amount}</p>}</div>
            <div><label className="field-label" htmlFor="tx-date">Date</label><input id="tx-date" className="field-input" type="date" value={form.date} onChange={(event) => update('date', event.target.value)} />{errors.date && <p className="field-error">{errors.date}</p>}</div>
          </div>
          <div><label className="field-label" htmlFor="tx-category">Category</label><select id="tx-category" className="field-input" value={form.category} onChange={(event) => update('category', event.target.value)}>{CATEGORIES.map((category) => <option key={category}>{category}</option>)}</select></div>
          <div><label className="field-label" htmlFor="tx-note">Note <span className="font-normal text-muted">(optional)</span></label><textarea id="tx-note" rows="2" className="field-input resize-none" value={form.note} onChange={(event) => update('note', event.target.value)} placeholder="Add a little context..." maxLength={250} /></div>
          <div className="flex justify-end gap-2 border-t border-line pt-4"><button type="button" onClick={onClose} className="secondary-button">Cancel</button><button type="submit" disabled={saving} className="primary-button">{saving ? 'Saving...' : transaction ? 'Save changes' : 'Add transaction'}</button></div>
        </form>
      </div>
    </div>
  );
}

import { useMemo, useState } from 'react';
import { Plus, Search, SlidersHorizontal, ArrowDownLeft, ArrowUpRight, Pencil, Trash2, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CATEGORIES, currency, shortDate } from '../lib/format';
import PageHeader from '../components/PageHeader';
import TransactionModal from '../components/TransactionModal';
import CategoryIcon from '../components/CategoryIcon';
import EmptyState from '../components/EmptyState';

export default function Transactions() {
  const { transactions, addTransaction, updateTransaction, deleteTransaction } = useApp();
  const [search, setSearch] = useState('');
  const [type, setType] = useState('all');
  const [category, setCategory] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const filtered = useMemo(() => transactions.filter((item) => {
    const matchesSearch = `${item.title} ${item.category} ${item.note || ''}`.toLowerCase().includes(search.toLowerCase());
    return matchesSearch && (type === 'all' || item.type === type) && (category === 'all' || item.category === category);
  }), [transactions, search, type, category]);

  const income = filtered.filter((item) => item.type === 'income').reduce((sum, item) => sum + item.amount, 0);
  const expense = filtered.filter((item) => item.type === 'expense').reduce((sum, item) => sum + item.amount, 0);
  const openEdit = (item) => { setEditing(item); setModalOpen(true); };
  const closeModal = () => { setModalOpen(false); setEditing(null); };
  const save = async (body) => editing ? updateTransaction(editing.id, body) : addTransaction(body);
  const remove = async (item) => { if (window.confirm(`Delete “${item.title}”? This cannot be undone.`)) await deleteTransaction(item.id); };

  return (
    <>
      <PageHeader eyebrow="YOUR MONEY, IN MOTION" title="Every little detail, in one place." description="Add, edit and review your income and expenses. Staying consistent matters more than being perfect." action={<button className="primary-button" onClick={() => setModalOpen(true)}><Plus size={16} /> Add transaction</button>} />

      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div className="mini-stat"><span className="mini-stat-icon bg-[#eaf4ee] text-forest"><ArrowDownLeft size={16} /></span><div><p className="text-[10px] text-muted">Income in view</p><p className="mt-0.5 text-[16px] font-extrabold text-forest">{currency(income)}</p></div></div>
        <div className="mini-stat"><span className="mini-stat-icon bg-[#fff2e6] text-[#c77a36]"><ArrowUpRight size={16} /></span><div><p className="text-[10px] text-muted">Expenses in view</p><p className="mt-0.5 text-[16px] font-extrabold text-ink">{currency(expense)}</p></div></div>
        <div className="mini-stat col-span-2 sm:col-span-1"><span className="mini-stat-icon bg-[#edf1fa] text-[#6780b3]"><SlidersHorizontal size={16} /></span><div><p className="text-[10px] text-muted">Matching records</p><p className="mt-0.5 text-[16px] font-extrabold text-ink">{filtered.length}<span className="ml-1 text-[10px] font-medium text-muted">transactions</span></p></div></div>
      </div>

      <div className="surface-card overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-line p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div className="relative w-full sm:max-w-[280px]"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9aa49d]" /><input className="field-input !pl-9" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search transactions..." /></div>
          <div className="flex gap-2"><select className="filter-select flex-1 sm:flex-none" value={type} onChange={(event) => setType(event.target.value)}><option value="all">All types</option><option value="expense">Expenses</option><option value="income">Income</option></select><select className="filter-select flex-1 sm:flex-none" value={category} onChange={(event) => setCategory(event.target.value)}><option value="all">All categories</option>{CATEGORIES.map((item) => <option key={item}>{item}</option>)}</select></div>
        </div>

        {filtered.length ? <>
          <div className="hidden grid-cols-[minmax(0,1fr)_130px_110px_100px_76px] gap-3 bg-[#fafbf9] px-5 py-3 text-[9px] font-bold uppercase tracking-[.9px] text-[#9aa49d] sm:grid"><span>Transaction</span><span>Category</span><span>Date</span><span className="text-right">Amount</span><span className="text-right">Actions</span></div>
          <div className="divide-y divide-[#f0f2ef]">
            {filtered.map((item) => <div key={item.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3.5 transition hover:bg-[#fcfdfb] sm:grid-cols-[minmax(0,1fr)_130px_110px_100px_76px] sm:px-5">
              <div className="flex min-w-0 items-center gap-3"><CategoryIcon category={item.category} /><div className="min-w-0"><p className="truncate text-[12px] font-bold text-ink">{item.title}</p>{item.note && <p className="mt-0.5 truncate text-[10px] text-muted">{item.note}</p>}</div></div>
              <span className="hidden text-[11px] text-[#69766e] sm:block">{item.category}</span>
              <span className="hidden text-[11px] text-muted sm:block">{shortDate(item.date)}</span>
              <div className="text-right"><p className={`text-[12px] font-bold ${item.type === 'income' ? 'text-forest' : 'text-ink'}`}>{item.type === 'income' ? '+' : '−'}{currency(item.amount)}</p><p className="mt-0.5 text-[9px] text-muted sm:hidden">{shortDate(item.date)} · {item.category}</p></div>
              <div className="col-span-2 flex justify-end gap-1 sm:col-span-1"><button className="table-action" onClick={() => openEdit(item)} aria-label={`Edit ${item.title}`}><Pencil size={14} /></button><button className="table-action table-action-danger" onClick={() => remove(item)} aria-label={`Delete ${item.title}`}><Trash2 size={14} /></button></div>
            </div>)}
          </div>
        </> : <EmptyState title="No matching transactions" description={search || type !== 'all' || category !== 'all' ? 'Try changing or clearing your filters.' : 'Add a transaction and it will appear here.'} />}
        <div className="flex items-center justify-between border-t border-line bg-[#fcfdfb] px-5 py-3 text-[10px] text-muted"><span>Showing {filtered.length} {filtered.length === 1 ? 'record' : 'records'}</span>{(search || type !== 'all' || category !== 'all') && <button className="inline-flex items-center gap-1 font-bold text-forest" onClick={() => { setSearch(''); setType('all'); setCategory('all'); }}><X size={12} /> Clear filters</button>}</div>
      </div>

      <TransactionModal open={modalOpen} onClose={closeModal} onSave={save} transaction={editing} />
    </>
  );
}

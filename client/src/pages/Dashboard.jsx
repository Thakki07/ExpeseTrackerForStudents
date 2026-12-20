import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Wallet, TrendingDown, TrendingUp, PiggyBank, Plus, Sparkles, ChevronRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { currency, monthLabel, percent } from '../lib/format';
import PageHeader from '../components/PageHeader';
import StatCard from '../components/StatCard';
import TransactionItem from '../components/TransactionItem';
import CategoryIcon from '../components/CategoryIcon';
import TransactionModal from '../components/TransactionModal';
import EmptyState from '../components/EmptyState';

function CashFlowChart({ data = [] }) {
  const maxValue = Math.max(1, ...data.flatMap((item) => [item.income, item.expenses]));
  return (
    <div className="pt-3">
      <div className="flex h-[148px] items-end justify-between gap-2 border-b border-dashed border-[#e5eae5] px-1">
        {data.map((item) => (
          <div key={item.key} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2">
            <div className="flex h-[120px] w-full items-end justify-center gap-[3px] sm:gap-1.5">
              <div title={`Income ${currency(item.income)}`} className="chart-bar chart-bar-income" style={{ height: `${Math.max(item.income ? 4 : 1, (item.income / maxValue) * 100)}%` }} />
              <div title={`Expenses ${currency(item.expenses)}`} className="chart-bar chart-bar-expense" style={{ height: `${Math.max(item.expenses ? 4 : 1, (item.expenses / maxValue) * 100)}%` }} />
            </div>
            <span className="text-[9px] font-medium text-[#98a39b]">{item.month}</span>
          </div>
        ))}
      </div>
      <div className="mt-4 flex items-center gap-4 text-[10px] text-muted"><span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-sm bg-[#76ad8b]" />Income</span><span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-sm bg-[#e8b487]" />Expenses</span><span className="ml-auto text-[9px]">Last 6 months</span></div>
    </div>
  );
}

export default function Dashboard() {
  const { summary, transactions, loading, addTransaction, updateTransaction, deleteTransaction, month, budgets } = useApp();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const categoryRows = useMemo(() => [...(summary?.categorySpend || [])].filter((item) => item.spent > 0).sort((a, b) => b.spent - a.spent).slice(0, 5), [summary]);

  const openEdit = (item) => { setEditing(item); setModalOpen(true); };
  const closeModal = () => { setModalOpen(false); setEditing(null); };
  const save = async (body) => editing ? updateTransaction(editing.id, body) : addTransaction(body);
  const remove = async (item) => { if (window.confirm(`Delete “${item.title}”?`)) await deleteTransaction(item.id); };

  if (loading && !summary) return <div className="space-y-5"><div className="skeleton h-8 w-64" /><div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{[1, 2, 3, 4].map((item) => <div className="skeleton h-32" key={item} />)}</div><div className="skeleton h-72" /></div>;

  const data = summary || { totalIncome: 0, totalExpenses: 0, balance: 0, totalBudget: 0, budgetRemaining: 0, budgetUsedPercent: 0, trend: [], recentTransactions: [], categorySpend: [] };
  const remainingPositive = data.budgetRemaining >= 0;

  return (
    <>
      <PageHeader eyebrow="YOUR FINANCIAL PICTURE" title="A clearer view of your money." description={`A little visibility goes a long way. Here is how ${monthLabel(month)} is looking.`} action={<button className="primary-button" onClick={() => setModalOpen(true)}><Plus size={16} /> Add transaction</button>} />

      <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatCard label="Net balance this month" value={currency(data.balance)} icon={Wallet} tone="green" note="Income minus expenses" />
        <StatCard label="Spent this month" value={currency(data.totalExpenses)} icon={TrendingDown} tone="orange" note={`${data.transactionCount} recorded transactions`} />
        <StatCard label="Money received" value={currency(data.totalIncome)} icon={TrendingUp} tone="blue" note="Income recorded this month" />
        <StatCard label="Budget remaining" value={currency(data.budgetRemaining)} icon={PiggyBank} tone="purple" note={data.totalBudget ? (remainingPositive ? 'Room left in your plan' : 'You are over your total budget') : 'Set budgets to start planning'} />
      </section>

      <section className="mt-5 grid grid-cols-1 gap-4 xl:grid-cols-[1.48fr_1fr]">
        <div className="surface-card p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3"><div><p className="section-eyebrow">CASH FLOW</p><h3 className="card-title mt-1">Your money over time</h3><p className="mt-1 text-[11px] text-muted">Compare what comes in with what goes out.</p></div><span className="rounded-xl bg-[#eef5ef] p-2 text-forest"><TrendingUp size={17} /></span></div>
          <CashFlowChart data={data.trend} />
        </div>
        <div className="surface-card p-5 sm:p-6">
          <div className="flex items-start justify-between"><div><p className="section-eyebrow">BUDGET CHECK-IN</p><h3 className="card-title mt-1">Monthly spending plan</h3></div><Link className="subtle-link" to="/budgets">Manage <ChevronRight size={13} /></Link></div>
          <div className="mt-5 flex items-end justify-between"><div><p className="font-display text-[27px] font-extrabold tracking-[-1px] text-ink">{percent(data.totalExpenses, data.totalBudget)}<span className="text-[15px] text-muted">%</span></p><p className="mt-0.5 text-[10px] text-muted">of your total budget used</p></div><div className="text-right"><p className="text-[12px] font-bold text-ink">{currency(data.totalExpenses)}</p><p className="text-[10px] text-muted">of {currency(data.totalBudget)}</p></div></div>
          <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-[#edf0ed]"><div className={`h-full rounded-full transition-all ${data.budgetUsedPercent > 100 ? 'bg-[#dc8b65]' : 'bg-[#71a985]'}`} style={{ width: `${Math.min(100, data.budgetUsedPercent)}%` }} /></div>
          <div className="mt-4 flex items-center justify-between border-b border-line pb-4 text-[10px]"><span className="text-muted">{remainingPositive ? 'Available to spend' : 'Over budget by'}</span><span className={`font-bold ${remainingPositive ? 'text-forest' : 'text-[#cf805d]'}`}>{currency(Math.abs(data.budgetRemaining))}</span></div>
          <div className="mt-3 space-y-3">
            {categoryRows.slice(0, 3).map((item) => <div key={item.category} className="flex items-center gap-2"><CategoryIcon category={item.category} size={14} /><div className="min-w-0 flex-1"><div className="mb-1 flex justify-between gap-2 text-[10px]"><span className="font-semibold text-ink">{item.category}</span><span className="text-muted">{currency(item.spent)}</span></div><div className="h-1.5 overflow-hidden rounded-full bg-[#eff2ef]"><div className="h-full rounded-full bg-[#9bbca5]" style={{ width: `${item.limit ? Math.min(100, percent(item.spent, item.limit)) : 100}%` }} /></div></div></div>)}
            {!categoryRows.length && <p className="py-3 text-center text-[11px] text-muted">Your category spending will show here.</p>}
          </div>
          <Link to="/budgets" className="mt-4 flex items-center justify-center gap-1.5 rounded-xl border border-line py-2.5 text-[11px] font-bold text-forest transition hover:bg-[#f7faf7]">View all budgets <ArrowRight size={14} /></Link>
        </div>
      </section>

      <section className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-[1.48fr_1fr]">
        <div className="surface-card overflow-hidden">
          <div className="flex items-center justify-between px-5 pb-3 pt-5 sm:px-6"><div><p className="section-eyebrow">RECENT ACTIVITY</p><h3 className="card-title mt-1">Latest transactions</h3></div><Link className="subtle-link" to="/transactions">See all <ChevronRight size={13} /></Link></div>
          <div className="px-3 pb-3 sm:px-5">{data.recentTransactions.length ? data.recentTransactions.slice(0, 5).map((item) => <TransactionItem key={item.id} transaction={item} onEdit={openEdit} onDelete={remove} />) : <EmptyState title="No transactions yet" description="Add your first income or expense to get started." />}</div>
        </div>
        <div className="coach-promo p-5 sm:p-6">
          <div className="flex items-center justify-between"><span className="rounded-xl bg-white/75 p-2 text-forest"><Sparkles size={18} /></span><span className="rounded-full border border-[#d7e8dc] bg-white/55 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[.8px] text-forest">AI powered</span></div>
          <p className="mt-5 text-[10px] font-bold uppercase tracking-[1.3px] text-[#5b8368]">A little guidance goes far</p>
          <h3 className="mt-2 max-w-[250px] font-display text-[22px] font-extrabold leading-[1.2] tracking-[-.8px] text-ink">Make your money work a little smarter.</h3>
          <p className="mt-2 max-w-[270px] text-[11px] leading-[1.7] text-[#6c7d71]">Get a spending breakdown, spot patterns and discover simple ways to save.</p>
          <Link to="/ai-coach" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-forest px-4 py-2.5 text-[11px] font-bold text-white shadow-sm transition hover:bg-[#194d3b]">Talk to your AI coach <ArrowUpRight size={14} /></Link>
          <div className="pointer-events-none absolute -bottom-10 -right-7 h-36 w-36 rounded-full border-[20px] border-white/25" />
        </div>
      </section>

      <TransactionModal open={modalOpen} onClose={closeModal} onSave={save} transaction={editing} />
    </>
  );
}

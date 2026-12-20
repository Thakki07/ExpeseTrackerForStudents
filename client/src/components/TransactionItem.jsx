import { ArrowDownLeft, ArrowUpRight, MoreHorizontal } from 'lucide-react';
import CategoryIcon from './CategoryIcon';
import { currency, shortDate } from '../lib/format';

export default function TransactionItem({ transaction, onEdit, onDelete, compact = false }) {
  const income = transaction.type === 'income';
  return (
    <div className={`transaction-row group ${compact ? 'transaction-row-compact' : ''}`}>
      <CategoryIcon category={transaction.category} size={17} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-[12px] font-bold text-ink">{transaction.title}</p>
        <p className="mt-0.5 text-[10px] text-muted">{transaction.category} <span className="px-1 text-[#c6cdc8]">·</span> {shortDate(transaction.date)}</p>
      </div>
      <div className="text-right">
        <p className={`text-[12px] font-bold tabular-nums ${income ? 'text-[#39845e]' : 'text-ink'}`}>{income ? '+' : '−'}{currency(transaction.amount)}</p>
        <p className="mt-0.5 text-[9px] text-muted">{income ? 'Income' : 'Expense'}</p>
      </div>
      {(onEdit || onDelete) && <div className="relative ml-1 flex gap-1 opacity-100 sm:opacity-0 sm:transition-opacity sm:group-hover:opacity-100">
        {onEdit && <button className="row-action" onClick={() => onEdit(transaction)} title="Edit transaction"><MoreHorizontal size={16} /></button>}
        {onDelete && <button className="row-action row-action-delete" onClick={() => onDelete(transaction)} title="Delete transaction"><span className="text-[14px]">×</span></button>}
      </div>}
      {!onEdit && !onDelete && <span className={`ml-1 rounded-full p-1 ${income ? 'bg-[#eaf4ee] text-[#39845e]' : 'bg-[#f2f4f1] text-[#859088]'}`}>{income ? <ArrowDownLeft size={13} /> : <ArrowUpRight size={13} />}</span>}
    </div>
  );
}

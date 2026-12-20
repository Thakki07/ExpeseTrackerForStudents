import { categories } from './db.js';

export function isValidMonth(value) {
  return typeof value === 'string' && /^\d{4}-\d{2}$/.test(value);
}

export function isValidDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

export function validateTransaction(body) {
  const errors = {};
  if (!body || typeof body !== 'object') return { errors: { form: 'Please provide transaction details.' } };
  if (typeof body.title !== 'string' || !body.title.trim()) errors.title = 'Please enter a title.';
  if (!['expense', 'income'].includes(body.type)) errors.type = 'Choose income or expense.';
  const amount = Number(body.amount);
  if (!Number.isFinite(amount) || amount <= 0 || amount > 100000000) errors.amount = 'Enter an amount greater than zero.';
  if (!categories.includes(body.category)) errors.category = 'Choose a valid category.';
  if (!isValidDate(body.date)) errors.date = 'Choose a valid date.';
  if (body.note !== undefined && typeof body.note !== 'string') errors.note = 'Note must be text.';
  return { errors, value: {
    title: String(body.title || '').trim().slice(0, 80),
    type: body.type,
    amount: Math.round(amount * 100) / 100,
    category: body.category,
    date: body.date,
    note: String(body.note || '').trim().slice(0, 250)
  } };
}

export function buildSummary(database, month) {
  const transactions = database.transactions.filter((item) => item.date.startsWith(month));
  const expenses = transactions.filter((item) => item.type === 'expense');
  const incomes = transactions.filter((item) => item.type === 'income');
  const totalExpenses = expenses.reduce((sum, item) => sum + item.amount, 0);
  const totalIncome = incomes.reduce((sum, item) => sum + item.amount, 0);
  const monthBudgets = database.budgets.filter((item) => item.month === month);
  const totalBudget = monthBudgets.reduce((sum, item) => sum + item.limit, 0);
  const categorySpend = database.categories.map((category) => {
    const spent = expenses.filter((item) => item.category === category).reduce((sum, item) => sum + item.amount, 0);
    const budget = monthBudgets.find((item) => item.category === category);
    return { category, spent, limit: budget?.limit || 0, remaining: (budget?.limit || 0) - spent };
  }).filter((item) => item.spent > 0 || item.limit > 0);

  const trend = [];
  const [year, monthNumber] = month.split('-').map(Number);
  for (let offset = 5; offset >= 0; offset -= 1) {
    const date = new Date(year, monthNumber - 1 - offset, 1);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    const monthItems = database.transactions.filter((item) => item.date.startsWith(key));
    trend.push({
      month: date.toLocaleString('en-IN', { month: 'short' }),
      key,
      income: monthItems.filter((item) => item.type === 'income').reduce((sum, item) => sum + item.amount, 0),
      expenses: monthItems.filter((item) => item.type === 'expense').reduce((sum, item) => sum + item.amount, 0)
    });
  }

  return {
    month,
    totalIncome,
    totalExpenses,
    balance: totalIncome - totalExpenses,
    totalBudget,
    budgetRemaining: totalBudget - totalExpenses,
    budgetUsedPercent: totalBudget > 0 ? Math.round((totalExpenses / totalBudget) * 100) : 0,
    transactionCount: transactions.length,
    categorySpend,
    trend,
    recentTransactions: [...transactions].sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id)).slice(0, 6)
  };
}

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../lib/api';
import { monthKey } from '../lib/format';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [month] = useState(monthKey());
  const [summary, setSummary] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [toast, setToast] = useState(null);
  const [apiOnline, setApiOnline] = useState(true);

  const notify = useCallback((message, tone = 'success') => {
    setToast({ message, tone, id: Date.now() });
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const refresh = useCallback(async (silent = false) => {
    if (silent) setRefreshing(true);
    else setLoading(true);
    try {
      const [summaryResult, transactionResult, budgetResult] = await Promise.all([
        api.getSummary(month), api.getTransactions({ month }), api.getBudgets(month)
      ]);
      setSummary(summaryResult.data);
      setTransactions(transactionResult.data);
      setBudgets(budgetResult.data);
      setApiOnline(true);
    } catch (error) {
      setApiOnline(false);
      if (!silent) notify(error.message || 'Could not connect to the server.', 'error');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [month, notify]);

  useEffect(() => { refresh(); }, [refresh]);

  const addTransaction = useCallback(async (body) => {
    await api.addTransaction(body);
    await refresh(true);
    notify('Transaction added successfully.');
  }, [notify, refresh]);

  const updateTransaction = useCallback(async (id, body) => {
    await api.updateTransaction(id, body);
    await refresh(true);
    notify('Transaction updated.');
  }, [notify, refresh]);

  const deleteTransaction = useCallback(async (id) => {
    await api.deleteTransaction(id);
    await refresh(true);
    notify('Transaction deleted.');
  }, [notify, refresh]);

  const saveBudget = useCallback(async (body) => {
    await api.saveBudget({ ...body, month });
    await refresh(true);
    notify('Budget saved.');
  }, [month, notify, refresh]);

  const removeBudget = useCallback(async (category) => {
    await api.deleteBudget(category, month);
    await refresh(true);
    notify(`${category} budget removed.`);
  }, [month, notify, refresh]);

  const resetDemo = useCallback(async () => {
    await api.resetDemo();
    await refresh(true);
    notify('Demo data has been restored.');
  }, [notify, refresh]);

  const value = useMemo(() => ({
    month, summary, transactions, budgets, loading, refreshing, toast, apiOnline,
    notify, refresh, addTransaction, updateTransaction, deleteTransaction,
    saveBudget, removeBudget, resetDemo, dismissToast: () => setToast(null)
  }), [month, summary, transactions, budgets, loading, refreshing, toast, apiOnline,
    notify, refresh, addTransaction, updateTransaction, deleteTransaction, saveBudget, removeBudget, resetDemo]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used inside AppProvider.');
  return context;
}

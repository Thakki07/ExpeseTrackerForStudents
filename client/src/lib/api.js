const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options
  });
  let payload;
  try {
    payload = await response.json();
  } catch {
    payload = {};
  }
  if (!response.ok) {
    const error = new Error(payload.message || 'Request failed. Please try again.');
    error.status = response.status;
    error.details = payload.errors || {};
    throw error;
  }
  return payload;
}

export const api = {
  health: () => request('/health'),
  getSummary: (month) => request(`/summary?month=${encodeURIComponent(month)}`),
  getTransactions: (params = {}) => {
    const query = new URLSearchParams(Object.entries(params).filter(([, value]) => value !== undefined && value !== ''));
    return request(`/transactions${query.size ? `?${query}` : ''}`);
  },
  addTransaction: (body) => request('/transactions', { method: 'POST', body: JSON.stringify(body) }),
  updateTransaction: (id, body) => request(`/transactions/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteTransaction: (id) => request(`/transactions/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  getBudgets: (month) => request(`/budgets?month=${encodeURIComponent(month)}`),
  saveBudget: (body) => request('/budgets', { method: 'PUT', body: JSON.stringify(body) }),
  deleteBudget: (category, month) => request(`/budgets/${encodeURIComponent(category)}?month=${encodeURIComponent(month)}`, { method: 'DELETE' }),
  coach: (body) => request('/ai/coach', { method: 'POST', body: JSON.stringify(body) }),
  resetDemo: () => request('/demo/reset', { method: 'POST' })
};

import { EXPENSE_CATEGORIES } from '../data/categories';

// Format currency in INR
export function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);
}

// Parse date-only values as local dates so they do not shift across time zones.
export function parseDate(dateStr) {
  if (!dateStr) return new Date(NaN);
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return new Date(`${dateStr}T00:00:00`);
  }
  return new Date(dateStr);
}

export function toDateInputValue(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// Format date to readable string
export function formatDate(dateStr) {
  const d = parseDate(dateStr);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

// Get month name from date string
export function getMonthName(dateStr) {
  const d = parseDate(dateStr);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
}

// Get YYYY-MM from date string
export function getMonthKey(dateStr) {
  return dateStr ? dateStr.slice(0, 7) : '';
}

export function getCurrentMonthKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

export function formatMonthKey(monthKey) {
  const d = parseDate(`${monthKey}-01`);
  if (Number.isNaN(d.getTime())) return monthKey;
  return d.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
}

export function shiftMonth(monthKey, offset) {
  const [year, month] = monthKey.split('-').map(Number);
  const d = new Date(year, month - 1 + offset, 1);
  return getCurrentMonthKey(d);
}

// Export to CSV
export function exportToCSV(transactions, filename = 'transactions.csv') {
  const escapeCell = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`;
  const headers = ['ID', 'Date', 'Description', 'Category', 'Type', 'Amount'];
  const rows = transactions.map(t => [
    t.id,
    t.date,
    t.description,
    t.category,
    t.type,
    t.amount,
  ].map(escapeCell));
  const csvContent = [headers.map(escapeCell), ...rows].map(r => r.join(',')).join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

// Export to JSON
export function exportToJSON(transactions, filename = 'transactions.json') {
  const blob = new Blob([JSON.stringify(transactions, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

// Compute summary stats from transactions
export function computeSummary(transactions) {
  const now = new Date();
  const currentMonthKey = getCurrentMonthKey(now);
  const prevMonthKey = shiftMonth(currentMonthKey, -1);

  const currentMonth = transactions.filter(t => t.date.startsWith(currentMonthKey));
  const prevMonth = transactions.filter(t => t.date.startsWith(prevMonthKey));

  const totalIncome = transactions.filter(t => t.type === 'income').reduce((s, t) => s + Number(t.amount), 0);
  const totalExpense = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + Number(t.amount), 0);
  const balance = totalIncome - totalExpense;

  const monthlyIncome = currentMonth.filter(t => t.type === 'income').reduce((s, t) => s + Number(t.amount), 0);
  const monthlyExpense = currentMonth.filter(t => t.type === 'expense').reduce((s, t) => s + Number(t.amount), 0);

  const prevMonthlyExpense = prevMonth.filter(t => t.type === 'expense').reduce((s, t) => s + Number(t.amount), 0);
  const prevMonthlyIncome = prevMonth.filter(t => t.type === 'income').reduce((s, t) => s + Number(t.amount), 0);

  const savingsRate = monthlyIncome > 0 ? Math.round(((monthlyIncome - monthlyExpense) / monthlyIncome) * 100) : 0;

  return {
    balance,
    totalIncome,
    totalExpense,
    monthlyIncome,
    monthlyExpense,
    savingsRate,
    prevMonthlyExpense,
    prevMonthlyIncome,
    currentMonthKey,
    prevMonthKey,
  };
}

// Get monthly data for chart (last 6 months)
export function getMonthlyChartData(transactions, now = new Date()) {
  const months = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = getCurrentMonthKey(d);
    const label = d.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' });
    const mTxns = transactions.filter(t => t.date.startsWith(key));
    const income = mTxns.filter(t => t.type === 'income').reduce((s, t) => s + Number(t.amount), 0);
    const expense = mTxns.filter(t => t.type === 'expense').reduce((s, t) => s + Number(t.amount), 0);
    months.push({ month: label, income, expense, savings: income - expense });
  }
  return months;
}

// Get spending breakdown by category for a month. Pass an empty monthKey for all time.
export function getCategoryBreakdown(transactions, monthKey = getCurrentMonthKey()) {
  const expenses = transactions.filter(t =>
    t.type === 'expense' && (!monthKey || t.date.startsWith(monthKey))
  );
  const map = {};
  expenses.forEach(t => {
    map[t.category] = (map[t.category] || 0) + Number(t.amount);
  });
  return Object.entries(map)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);
}

// Get insights
export function getInsights(transactions) {
  const now = new Date();
  const currentMonthKey = getCurrentMonthKey(now);
  const prevMonthKey = shiftMonth(currentMonthKey, -1);

  const currentExpenses = transactions.filter(t => t.type === 'expense' && t.date.startsWith(currentMonthKey));
  const prevExpenses = transactions.filter(t => t.type === 'expense' && t.date.startsWith(prevMonthKey));

  const catMap = {};
  currentExpenses.forEach(t => { catMap[t.category] = (catMap[t.category] || 0) + Number(t.amount); });
  const topCategory = Object.entries(catMap).sort((a, b) => b[1] - a[1])[0];

  const allCatMap = {};
  transactions.filter(t => t.type === 'expense').forEach(t => {
    allCatMap[t.category] = (allCatMap[t.category] || 0) + Number(t.amount);
  });
  const top3 = Object.entries(allCatMap).sort((a, b) => b[1] - a[1]).slice(0, 3);

  const currentTotal = currentExpenses.reduce((s, t) => s + Number(t.amount), 0);
  const prevTotal = prevExpenses.reduce((s, t) => s + Number(t.amount), 0);
  const expenseChange = prevTotal > 0 ? Math.round(((currentTotal - prevTotal) / prevTotal) * 100) : 0;

  const currentIncome = transactions.filter(t => t.type === 'income' && t.date.startsWith(currentMonthKey))
    .reduce((s, t) => s + Number(t.amount), 0);
  const ratio = currentIncome > 0 ? Math.round((currentTotal / currentIncome) * 100) : 0;

  return { topCategory, top3, currentTotal, prevTotal, expenseChange, ratio };
}

// Calculate category and overall budget progress for any selected month.
export function getBudgetOverview(transactions, budgets = {}, monthKey = getCurrentMonthKey()) {
  const monthExpenses = transactions.filter(t =>
    t.type === 'expense' && t.date.startsWith(monthKey)
  );
  const categoryNames = [...new Set([...EXPENSE_CATEGORIES, ...Object.keys(budgets || {})])];

  const categories = categoryNames.map(category => {
    const limit = Math.max(0, Number(budgets?.[category]) || 0);
    const spent = monthExpenses
      .filter(t => t.category === category)
      .reduce((sum, t) => sum + Number(t.amount), 0);
    const rawPercent = limit > 0 ? (spent / limit) * 100 : spent > 0 ? 100 : 0;
    const remaining = limit - spent;
    let status = 'on-track';
    if (limit === 0) status = 'unbudgeted';
    else if (remaining < 0) status = 'over';
    else if (rawPercent >= 80) status = 'warning';
    return {
      category,
      limit,
      spent,
      remaining,
      rawPercent,
      percent: Math.min(100, Math.round(rawPercent)),
      status,
    };
  });

  const totalLimit = categories.reduce((sum, item) => sum + item.limit, 0);
  const totalSpent = monthExpenses.reduce((sum, t) => sum + Number(t.amount), 0);
  const rawPercent = totalLimit > 0 ? (totalSpent / totalLimit) * 100 : totalSpent > 0 ? 100 : 0;
  const totalRemaining = totalLimit - totalSpent;
  const status = totalLimit === 0
    ? 'no-budget'
    : totalRemaining < 0
      ? 'over'
      : rawPercent >= 80
        ? 'warning'
        : 'on-track';

  return {
    monthKey,
    categories,
    totalLimit,
    totalSpent,
    totalRemaining,
    rawPercent,
    percent: Math.min(100, Math.round(rawPercent)),
    status,
  };
}

export function getGoalProgress(goal) {
  const target = Math.max(0, Number(goal?.target) || 0);
  const saved = Math.max(0, Number(goal?.saved) || 0);
  const rawPercent = target > 0 ? (saved / target) * 100 : 0;
  return {
    target,
    saved,
    remaining: Math.max(0, target - saved),
    rawPercent,
    percent: Math.min(100, Math.round(rawPercent)),
  };
}

export function getGoalSummary(goals = []) {
  const totals = goals.reduce((summary, goal) => {
    const progress = getGoalProgress(goal);
    summary.totalTarget += progress.target;
    summary.totalSaved += progress.saved;
    summary.totalRemaining += progress.remaining;
    return summary;
  }, { totalTarget: 0, totalSaved: 0, totalRemaining: 0 });

  return {
    ...totals,
    count: goals.length,
    percent: totals.totalTarget > 0 ? Math.min(100, Math.round((totals.totalSaved / totals.totalTarget) * 100)) : 0,
  };
}

export function getGoalMonthlyContribution(goal, now = new Date()) {
  const { remaining } = getGoalProgress(goal);
  if (remaining <= 0) return 0;
  const targetDate = parseDate(goal.targetDate);
  if (Number.isNaN(targetDate.getTime())) return remaining;
  const daysRemaining = Math.max(1, Math.ceil((targetDate - now) / 86400000));
  const monthsRemaining = Math.max(1, Math.ceil(daysRemaining / 30.44));
  return Math.ceil(remaining / monthsRemaining);
}

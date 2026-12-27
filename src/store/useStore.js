import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { mockTransactions } from '../data/mockData';
import { DEFAULT_BUDGETS } from '../data/categories';
import { toDateInputValue } from '../utils/helpers';

function makeGoalDate(monthsAhead) {
  const date = new Date();
  date.setMonth(date.getMonth() + monthsAhead);
  return toDateInputValue(date);
}

function createDefaultGoals() {
  return [
    {
      id: 'goal-emergency-fund',
      name: 'Emergency fund',
      target: 200000,
      saved: 85000,
      targetDate: makeGoalDate(12),
      icon: 'shield',
      color: '#818cf8',
    },
    {
      id: 'goal-dream-vacation',
      name: 'Dream vacation',
      target: 75000,
      saved: 22500,
      targetDate: makeGoalDate(6),
      icon: 'plane',
      color: '#f59e0b',
    },
    {
      id: 'goal-new-laptop',
      name: 'New laptop',
      target: 90000,
      saved: 45000,
      targetDate: makeGoalDate(3),
      icon: 'laptop',
      color: '#34d399',
    },
  ];
}

function makeGoalId() {
  return `goal-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

const emptyFilters = {
  search: '',
  type: 'all',
  category: 'all',
  dateFrom: '',
  dateTo: '',
  sortBy: 'date',
  sortDir: 'desc',
};

const useStore = create(
  persist(
    (set, get) => ({
      // Data
      transactions: mockTransactions,

      // Monthly budget limits, keyed by transaction category.
      budgets: { ...DEFAULT_BUDGETS },
      setBudgets: (updates) => {
        if (get().role !== 'admin') return;
        set((s) => ({
          budgets: {
            ...s.budgets,
            ...Object.fromEntries(
              Object.entries(updates).map(([category, amount]) => [
                category,
                Math.max(0, Number(amount) || 0),
              ])
            ),
          },
        }));
      },

      // Savings goals and their manually tracked contributions.
      goals: createDefaultGoals(),
      addGoal: (goal) => {
        if (get().role !== 'admin') return;
        set((s) => ({
          goals: [{
            ...goal,
            id: goal.id || makeGoalId(),
            target: Math.max(0, Number(goal.target) || 0),
            saved: Math.max(0, Number(goal.saved) || 0),
          }, ...s.goals],
        }));
      },
      updateGoal: (id, data) => {
        if (get().role !== 'admin') return;
        set((s) => ({
          goals: s.goals.map((goal) => goal.id === id ? {
            ...goal,
            ...data,
            target: Math.max(0, Number(data.target ?? goal.target) || 0),
            saved: Math.max(0, Number(data.saved ?? goal.saved) || 0),
          } : goal),
        }));
      },
      deleteGoal: (id) => {
        if (get().role !== 'admin') return;
        set((s) => ({ goals: s.goals.filter((goal) => goal.id !== id) }));
      },
      addGoalFunds: (id, amount) => {
        if (get().role !== 'admin') return;
        const contribution = Number(amount);
        if (!Number.isFinite(contribution) || contribution <= 0) return;
        set((s) => ({
          goals: s.goals.map((goal) => {
            if (goal.id !== id) return goal;
            const saved = Number(goal.saved) || 0;
            const target = Number(goal.target) || 0;
            return { ...goal, saved: Math.min(target, saved + contribution) };
          }),
        }));
      },

      // Role
      role: 'admin', // 'admin' | 'viewer'
      setRole: (role) => set({ role }),

      // Theme
      darkMode: true,
      toggleDarkMode: () => set((s) => ({ darkMode: !s.darkMode })),

      // Filters (Transactions page)
      filters: { ...emptyFilters },
      setFilter: (key, value) =>
        set((s) => ({ filters: { ...s.filters, [key]: value } })),
      resetFilters: () =>
        set({ filters: { ...emptyFilters } }),

      // CRUD (Admin only)
      addTransaction: (txn) => {
        if (get().role !== 'admin') return;
        set((s) => {
          // Compute next ID from current max to avoid collisions after page reload.
          const maxId = s.transactions.reduce((max, t) => {
            const num = parseInt(String(t.id).replace('TXN', ''), 10);
            return Number.isFinite(num) && num > max ? num : max;
          }, 0);
          return {
            transactions: [
              { ...txn, id: `TXN${String(maxId + 1).padStart(4, '0')}` },
              ...s.transactions,
            ],
          };
        });
      },

      updateTransaction: (id, data) => {
        if (get().role !== 'admin') return;
        set((s) => ({
          transactions: s.transactions.map((t) =>
            t.id === id ? { ...t, ...data } : t
          ),
        }));
      },

      deleteTransaction: (id) => {
        if (get().role !== 'admin') return;
        set((s) => ({
          transactions: s.transactions.filter((t) => t.id !== id),
        }));
      },

      // Computed filtered transactions
      getFilteredTransactions: () => {
        const { transactions, filters } = get();
        let list = [...transactions];

        if (filters.search) {
          const q = filters.search.toLowerCase();
          list = list.filter(
            (t) =>
              t.description.toLowerCase().includes(q) ||
              t.category.toLowerCase().includes(q) ||
              t.id.toLowerCase().includes(q)
          );
        }
        if (filters.type !== 'all') {
          list = list.filter((t) => t.type === filters.type);
        }
        if (filters.category !== 'all') {
          list = list.filter((t) => t.category === filters.category);
        }
        if (filters.dateFrom) {
          list = list.filter((t) => t.date >= filters.dateFrom);
        }
        if (filters.dateTo) {
          list = list.filter((t) => t.date <= filters.dateTo);
        }

        list.sort((a, b) => {
          let valA = a[filters.sortBy];
          let valB = b[filters.sortBy];
          if (filters.sortBy === 'amount') {
            valA = Number(valA);
            valB = Number(valB);
          }
          if (valA < valB) return filters.sortDir === 'asc' ? -1 : 1;
          if (valA > valB) return filters.sortDir === 'asc' ? 1 : -1;
          return 0;
        });

        return list;
      },
    }),
    {
      name: 'finance-dashboard-store',
      partialize: (s) => ({
        transactions: s.transactions,
        budgets: s.budgets,
        goals: s.goals,
        role: s.role,
        darkMode: s.darkMode,
      }),
    }
  )
);

export default useStore;

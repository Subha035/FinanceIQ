export const EXPENSE_CATEGORIES = [
  'Food & Dining',
  'Transport',
  'Shopping',
  'Entertainment',
  'Healthcare',
  'Utilities',
  'Rent',
  'Education',
  'Gym & Fitness',
];

export const INCOME_CATEGORIES = [
  'Salary',
  'Freelance Income',
  'Investment Return',
];

export const ALL_CATEGORIES = [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES];

// Suggested limits are a starting point, not a prescription. They can be edited
// from the Budgets page and are saved in the user's browser.
export const DEFAULT_BUDGETS = {
  'Food & Dining': 6000,
  Transport: 3500,
  Shopping: 5000,
  Entertainment: 2500,
  Healthcare: 4000,
  Utilities: 4000,
  Rent: 18000,
  Education: 3000,
  'Gym & Fitness': 2000,
};

export const CATEGORY_COLORS = {
  'Food & Dining': '#f59e0b',
  Transport: '#38bdf8',
  Shopping: '#ec4899',
  Entertainment: '#a78bfa',
  Healthcare: '#fb7185',
  Utilities: '#22d3ee',
  Rent: '#818cf8',
  Education: '#34d399',
  'Gym & Fitness': '#fbbf24',
  Salary: '#10b981',
  'Freelance Income': '#2dd4bf',
  'Investment Return': '#6366f1',
};

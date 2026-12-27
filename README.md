# FinanceIQ — Personal Finance Dashboard

A polished **Aurora interface** for the FinanceIQ dashboard, built with React + Vite. Track income, expenses, monthly budgets, and savings goals with rich visualizations, a completely redesigned responsive shell, and role-based access control.

## Quick Start

```bash
npm install
npm run dev
```

Open the local URL shown by Vite (usually [http://localhost:5173](http://localhost:5173)).

## Features

### Dashboard Overview
- Four summary cards: Total Balance, Monthly Income, Monthly Expenses, and Savings Rate
- Income vs expense area chart and monthly comparison bars for the last six months
- Current-month spending breakdown with category percentages
- Dashboard hero with quick actions, budget snapshot, goal spotlight, and recent activity
- Responsive dark and light themes

### Transactions
- 60+ realistic mock transactions across the last six months
- Search by description, category, or transaction ID
- Filter by type, category, and date range
- Sort by date, amount, or category in either direction
- Export filtered transactions as CSV or JSON
- Admin-only add, edit, and delete workflows

### Budgets
- Editable monthly limits for every expense category
- Month navigation with automatic spending calculations
- Overall and category progress bars
- Amber warnings at 80% of a limit and red overspending alerts
- Remaining balance, percentage used, and daily allowance
- Budget limits and progress are saved in `localStorage`

### Savings Goals
- Create, edit, and delete savings goals
- Target amount, current savings, target date, icon, and accent color
- Overall progress ring and per-goal progress bars
- Suggested monthly contribution based on the target date
- Add funds to a goal without creating an expense or changing your transaction balance
- Goals and contributions are saved in `localStorage`

### Insights
- Highest spending category this month
- Month-over-month expense change in percent and INR
- Expense-to-income ratio with a health indicator
- Top three all-time expense categories

### Role-Based UI (RBAC)
| Feature | Viewer | Admin |
|---|---|---|
| View dashboard and planning pages | ✅ | ✅ |
| View and export transactions | ✅ | ✅ |
| Add transaction | ❌ | ✅ |
| Edit transaction | ❌ | ✅ |
| Delete transaction | ❌ | ✅ |
| Edit budgets | ❌ | ✅ |
| Create/edit goals and add funds | ❌ | ✅ |

Switch roles using the dropdown in the header. Role and theme preferences are persisted locally.

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | React 18 + Vite |
| Routing | React Router v6 |
| State | Zustand with persist middleware |
| Charts | Recharts |
| Icons | Lucide React |
| Styling | Vanilla CSS with custom properties |
| Persistence | `localStorage` via Zustand |

## Project Structure

```text
src/
├── components/
│   ├── budgets/            # Budget editor
│   ├── cards/              # Summary cards
│   ├── charts/             # Recharts visualizations
│   ├── dashboard/          # Budget/goal snapshots and recent activity
│   ├── goals/              # Goal and contribution dialogs
│   ├── insights/
│   ├── layout/             # Aurora shell, navigation, and shared headers
│   └── transactions/
├── data/
│   ├── categories.js       # Categories, colors, and suggested budgets
│   └── mockData.js
├── pages/
│   ├── Dashboard.jsx
│   ├── Budgets.jsx
│   ├── Goals.jsx
│   ├── Insights.jsx
│   └── Transactions.jsx
├── store/
│   └── useStore.js
├── styles/
│   ├── index.css
│   ├── enhancements.css
│   └── interface.css       # Aurora design tokens and cross-page styling
└── utils/
    └── helpers.js
```

## Verification

```bash
npm run build
```

The app uses mock data by default. Dates are generated relative to the current month so the dashboard remains useful over time. All data stays in the browser; no backend or credentials are required.

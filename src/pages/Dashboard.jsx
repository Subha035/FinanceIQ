import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDownCircle,
  ArrowRight,
  ArrowUpCircle,
  CalendarDays,
  Percent,
  Sparkles,
  Target,
  Wallet,
  WalletCards,
} from 'lucide-react';
import useStore from '../store/useStore';
import {
  computeSummary,
  formatCurrency,
  formatMonthKey,
  getCategoryBreakdown,
  getMonthlyChartData,
} from '../utils/helpers';
import SummaryCard from '../components/cards/SummaryCard';
import BalanceTrendChart from '../components/charts/BalanceTrendChart';
import SpendingPieChart from '../components/charts/SpendingPieChart';
import MonthlyBarChart from '../components/charts/MonthlyBarChart';
import { BudgetSnapshot, GoalSnapshot, RecentActivity } from '../components/dashboard/DashboardPlanning';
import './Pages.css';
import '../components/dashboard/DashboardPlanning.css';

export default function Dashboard() {
  const { transactions, role, budgets, goals } = useStore();

  const summary = useMemo(() => computeSummary(transactions), [transactions]);
  const monthlyData = useMemo(() => getMonthlyChartData(transactions), [transactions]);
  const categoryData = useMemo(
    () => getCategoryBreakdown(transactions, summary.currentMonthKey),
    [transactions, summary.currentMonthKey]
  );

  const expenseChange = summary.prevMonthlyExpense > 0
    ? Math.round(((summary.monthlyExpense - summary.prevMonthlyExpense) / summary.prevMonthlyExpense) * 100)
    : undefined;
  const maxChartValue = Math.max(...monthlyData.flatMap((item) => [item.income, item.expense]), 1);

  const cards = [
    {
      title: 'Total Balance',
      value: formatCurrency(summary.balance),
      icon: Wallet,
      color: '#818cf8',
      footer: 'Across all transactions',
    },
    {
      title: 'Monthly Income',
      value: formatCurrency(summary.monthlyIncome),
      icon: ArrowUpCircle,
      color: '#34d399',
      change: summary.prevMonthlyIncome > 0
        ? Math.round(((summary.monthlyIncome - summary.prevMonthlyIncome) / summary.prevMonthlyIncome) * 100)
        : undefined,
      changeLabel: 'vs last month',
      footer: 'No previous month data',
    },
    {
      title: 'Monthly Expenses',
      value: formatCurrency(summary.monthlyExpense),
      icon: ArrowDownCircle,
      color: '#fb7185',
      change: expenseChange,
      changeLabel: 'vs last month',
      footer: 'No previous month data',
      goodTrend: 'down',
    },
    {
      title: 'Savings Rate',
      value: `${summary.savingsRate}%`,
      icon: Percent,
      color: '#fbbf24',
      footer: 'of this month’s income',
    },
  ];

  return (
    <div className="page dashboard-page">
      <div className="page-header dashboard-page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">
            {role === 'admin' ? <span className="badge badge-admin">Admin</span> : <span className="badge dashboard-viewer-badge">Viewer</span>}
            <span>Overview of your financial activity</span>
          </p>
        </div>
        <div className="dashboard-date-pill"><CalendarDays size={15} />{formatMonthKey(summary.currentMonthKey)}</div>
      </div>

      <section className="dashboard-hero">
        <div className="dashboard-hero__content">
          <p className="dashboard-hero__kicker"><Sparkles size={14} /> YOUR FINANCIAL COMMAND CENTER</p>
          <h2>Make every rupee <span>count.</span></h2>
          <p className="dashboard-hero__description">A clearer view of your money, with plans for today and goals for tomorrow.</p>
          <div className="dashboard-hero__actions">
            <Link to="/budgets" className="btn btn-primary"><WalletCards size={16} /> Plan a budget <ArrowRight size={15} /></Link>
            <Link to="/goals" className="btn dashboard-hero__secondary"><Target size={16} /> Track goals</Link>
          </div>
        </div>
        <div className="dashboard-hero__visual" aria-label="Six month income and expense comparison">
          <div className="dashboard-hero__visual-header"><span>INCOME VS EXPENSES</span><span>6M</span></div>
          <div className="hero-chart-bars">
            {monthlyData.map((item) => (
              <div className="hero-chart-bar" key={item.month} title={`${item.month}: ${item.income} income, ${item.expense} expenses`}>
                <span className="hero-chart-bar__income" style={{ height: `${item.income > 0 ? Math.max(8, (item.income / maxChartValue) * 100) : 4}%` }} />
                <span className="hero-chart-bar__expense" style={{ height: `${item.expense > 0 ? Math.max(8, (item.expense / maxChartValue) * 100) : 4}%` }} />
              </div>
            ))}
          </div>
          <div className="dashboard-hero__visual-footer"><span><i className="legend-dot legend-dot--income" />Income</span><span><i className="legend-dot legend-dot--expense" />Expenses</span></div>
        </div>
      </section>

      <div className="summary-grid stagger dashboard-summary-grid">
        {cards.map((card, index) => <SummaryCard key={card.title} {...card} index={index} />)}
      </div>

      <div className="charts-grid dashboard-charts-grid">
        <BalanceTrendChart data={monthlyData} />
        <SpendingPieChart data={categoryData} />
      </div>

      <MonthlyBarChart data={monthlyData} />

      <div className="dashboard-planning-grid">
        <BudgetSnapshot transactions={transactions} budgets={budgets} />
        <GoalSnapshot goals={goals} />
      </div>

      <RecentActivity transactions={transactions} />
    </div>
  );
}

import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDownCircle,
  ArrowRight,
  ArrowUpCircle,
  ArrowUpRight,
  CalendarDays,
  Percent,
  Sparkles,
  Target,
  Wallet,
} from 'lucide-react';
import useStore from '../store/useStore';
import {
  computeSummary,
  formatCurrency,
  formatMonthKey,
  getCategoryBreakdown,
  getMonthlyChartData,
} from '../utils/helpers';
import PageHeader from '../components/layout/PageHeader';
import SummaryCard from '../components/cards/SummaryCard';
import BalanceTrendChart from '../components/charts/BalanceTrendChart';
import SpendingPieChart from '../components/charts/SpendingPieChart';
import MonthlyBarChart from '../components/charts/MonthlyBarChart';
import { BudgetSnapshot, GoalSnapshot, RecentActivity } from '../components/dashboard/DashboardPlanning';
import './Dashboard.css';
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
  const monthlySaved = summary.monthlyIncome - summary.monthlyExpense;
  const isAdmin = role === 'admin';

  const cards = [
    { title: 'Total Balance', value: formatCurrency(summary.balance), icon: Wallet, color: '#a78bfa', footer: 'Across all transactions' },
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
    { title: 'Savings Rate', value: `${summary.savingsRate}%`, icon: Percent, color: '#fbbf24', footer: 'of this month’s income' },
  ];

  return (
    <div className="page fx-page dashboard-page">
      <PageHeader
        eyebrow="OVERVIEW"
        title="Dashboard"
        description="Your money, plans, and progress — all in one place."
        badge={<span className={`fx-role-badge fx-role-badge--${role}`}>{isAdmin ? 'Admin view' : 'Viewer view'}</span>}
        actions={
          <>
            <span className="fx-date-chip"><CalendarDays size={15} />{formatMonthKey(summary.currentMonthKey)}</span>
            <Link to="/transactions" className="btn btn-primary btn-sm">View transactions <ArrowUpRight size={15} /></Link>
          </>
        }
      />

      <section className="fx-hero">
        <div className="fx-hero__copy">
          <span className="fx-hero__pill"><Sparkles size={14} /> YOUR MONEY, IN FOCUS</span>
          <h2>Clarity for every <span>rupee.</span></h2>
          <p>Track spending, stay within your plan, and move closer to the goals that matter.</p>
          <div className="fx-hero__actions">
            <Link to="/budgets" className="fx-hero__primary">Plan your month <ArrowRight size={16} /></Link>
            <Link to="/goals" className="fx-hero__secondary"><Target size={16} /> Track goals</Link>
          </div>
        </div>
        <div className="fx-hero__panel">
          <div className="fx-hero__panel-header"><span>Monthly cash flow</span><span className="fx-hero__period">6M</span></div>
          <div className="fx-hero__panel-value"><strong>{formatCurrency(monthlySaved)}</strong><span>saved this month</span></div>
          <div className="fx-hero__bars" aria-label="Six month income and expense comparison">
            {monthlyData.map((item) => (
              <div className="fx-hero__bar" key={item.month} title={`${item.month}: ${formatCurrency(item.income)} income, ${formatCurrency(item.expense)} expenses`}>
                <span className="fx-hero__bar-income" style={{ height: `${item.income > 0 ? Math.max(8, (item.income / maxChartValue) * 100) : 4}%` }} />
                <span className="fx-hero__bar-expense" style={{ height: `${item.expense > 0 ? Math.max(8, (item.expense / maxChartValue) * 100) : 4}%` }} />
              </div>
            ))}
          </div>
          <div className="fx-hero__legend">
            <span><i className="fx-legend-dot fx-legend-dot--income" />Income</span>
            <span><i className="fx-legend-dot fx-legend-dot--expense" />Expenses</span>
            <span className="fx-hero__legend-value">{formatCurrency(summary.monthlyIncome)} in</span>
          </div>
        </div>
      </section>

      <div className="fx-metrics-grid">
        {cards.map((card, index) => <SummaryCard key={card.title} {...card} index={index} />)}
      </div>

      <div className="fx-dashboard-charts">
        <BalanceTrendChart data={monthlyData} />
        <SpendingPieChart data={categoryData} />
      </div>

      <div className="fx-dashboard-lower">
        <MonthlyBarChart data={monthlyData} />
        <div className="fx-dashboard-side">
          <BudgetSnapshot transactions={transactions} budgets={budgets} />
          <GoalSnapshot goals={goals} />
        </div>
      </div>

      <RecentActivity transactions={transactions} />
    </div>
  );
}

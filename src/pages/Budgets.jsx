import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  WalletCards,
} from 'lucide-react';
import useStore from '../store/useStore';
import { CATEGORY_COLORS } from '../data/categories';
import {
  formatCurrency,
  formatMonthKey,
  getBudgetOverview,
  getCurrentMonthKey,
  shiftMonth,
} from '../utils/helpers';
import BudgetModal from '../components/budgets/BudgetModal';
import './Budgets.css';

const statusLabels = {
  'on-track': 'On track',
  warning: 'Approaching limit',
  over: 'Over budget',
  unbudgeted: 'No limit set',
  'no-budget': 'No budget yet',
};

export default function Budgets() {
  const { transactions, budgets, role } = useStore();
  const [monthKey, setMonthKey] = useState(getCurrentMonthKey());
  const [showEditor, setShowEditor] = useState(false);
  const overview = useMemo(
    () => getBudgetOverview(transactions, budgets, monthKey),
    [transactions, budgets, monthKey]
  );
  const canEdit = role === 'admin';
  const isCurrentMonth = monthKey === getCurrentMonthKey();
  const [year, month] = monthKey.split('-').map(Number);
  const daysInMonth = new Date(year, month, 0).getDate();
  const daysLeft = isCurrentMonth
    ? Math.max(1, daysInMonth - new Date().getDate() + 1)
    : daysInMonth;
  const dailyAllowance = overview.totalRemaining > 0
    ? Math.ceil(overview.totalRemaining / daysLeft)
    : 0;
  const OverallStatusIcon = overview.status === 'on-track' ? CheckCircle2 : AlertTriangle;

  return (
    <div className="page budgets-page">
      <div className="page-header">
        <div>
          <p className="eyebrow"><Sparkles size={13} /> PLAN WITH CONFIDENCE</p>
          <h1 className="page-title">Budgets</h1>
          <p className="page-subtitle">Give every rupee a purpose and stay ahead of spending.</p>
        </div>
        <div className="page-actions budget-page-actions">
          <div className="month-switcher">
            <button type="button" onClick={() => setMonthKey((current) => shiftMonth(current, -1))} aria-label="Previous month">
              <ChevronLeft size={16} />
            </button>
            <label className="month-switcher__input">
              <CalendarDays size={15} />
              <input
                type="month"
                value={monthKey}
                onChange={(event) => event.target.value && setMonthKey(event.target.value)}
                aria-label="Budget month"
              />
            </label>
            <button type="button" onClick={() => setMonthKey((current) => shiftMonth(current, 1))} aria-label="Next month">
              <ChevronRight size={16} />
            </button>
          </div>
          {canEdit ? (
            <button className="btn btn-primary btn-sm" onClick={() => setShowEditor(true)}>
              <SlidersHorizontal size={15} /> Edit budgets
            </button>
          ) : (
            <span className="read-only-badge">Read-only</span>
          )}
        </div>
      </div>

      <section className={`budget-hero budget-hero--${overview.status}`}>
        <div className="budget-hero__glow" aria-hidden="true" />
        <div className="budget-hero__top">
          <div>
            <p className="budget-hero__month">{formatMonthKey(monthKey)}</p>
            <h2>{overview.status === 'no-budget' ? 'Set a budget to get started' : overview.status === 'over' ? 'Time to course-correct' : overview.status === 'warning' ? 'You’re nearing your limit' : 'Your spending plan is looking good'}</h2>
            <p>
              {overview.totalLimit > 0
                ? `${formatCurrency(overview.totalSpent)} spent across ${overview.categories.filter((item) => item.spent > 0).length} categories`
                : 'Add category limits to start your spending plan.'}
            </p>
          </div>
          <div className={`budget-hero__status budget-hero__status--${overview.status}`}>
            <OverallStatusIcon size={17} />
            {statusLabels[overview.status]}
          </div>
        </div>

        <div className="budget-hero__amount-row">
          <div>
            <span className="budget-hero__label">Total spent</span>
            <strong>{formatCurrency(overview.totalSpent)}</strong>
          </div>
          <div className="budget-hero__limit">
            <span className="budget-hero__label">Monthly budget</span>
            <strong>{formatCurrency(overview.totalLimit)}</strong>
          </div>
        </div>
        <div className="progress-track progress-track--large">
          <div
            className="progress-track__fill"
            style={{ width: `${overview.percent}%` }}
            role="progressbar"
            aria-valuenow={overview.percent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Total budget used"
          />
        </div>
        <div className="budget-hero__stats">
          <div>
            <span>{overview.totalRemaining >= 0 ? 'Remaining' : 'Over budget'}</span>
            <strong className={overview.totalRemaining < 0 ? 'text-danger' : ''}>
              {formatCurrency(Math.abs(overview.totalRemaining))}
            </strong>
          </div>
          <div>
            <span>Budget used</span>
            <strong>{Math.round(overview.rawPercent)}%</strong>
          </div>
          <div>
            <span>{isCurrentMonth ? 'Daily allowance' : 'Daily average'}</span>
            <strong>{formatCurrency(dailyAllowance)}</strong>
          </div>
        </div>
      </section>

      <div className="budget-section-heading">
        <div>
          <h2>Category budgets</h2>
          <p>Progress for {formatMonthKey(monthKey)}</p>
        </div>
        <span className="budget-section-heading__hint"><ShieldCheck size={14} /> Updates with your transactions</span>
      </div>

      <div className="budget-grid">
        {overview.categories.map((item) => {
          const StatusIcon = item.status === 'on-track' ? CheckCircle2 : AlertTriangle;
          return (
            <article
              className={`budget-category-card budget-category-card--${item.status}`}
              key={item.category}
              style={{ '--category-color': CATEGORY_COLORS[item.category] || 'var(--accent)' }}
            >
              <div className="budget-category-card__header">
                <div className="budget-category-card__name">
                  <span className="category-dot" />
                  <h3>{item.category}</h3>
                </div>
                <span className={`budget-status budget-status--${item.status}`}>
                  <StatusIcon size={12} /> {statusLabels[item.status]}
                </span>
              </div>
              <div className="budget-category-card__amounts">
                <strong>{formatCurrency(item.spent)}</strong>
                <span>of {formatCurrency(item.limit)}</span>
              </div>
              <div className="progress-track">
                <div className="progress-track__fill" style={{ width: `${item.percent}%` }} />
              </div>
              <div className="budget-category-card__footer">
                <span>{item.limit > 0 ? `${item.percent}% used` : 'Set a limit to track'}</span>
                <span className={item.remaining < 0 ? 'text-danger' : ''}>
                  {item.remaining >= 0
                    ? `${formatCurrency(item.remaining)} left`
                    : `${formatCurrency(Math.abs(item.remaining))} over`}
                </span>
              </div>
            </article>
          );
        })}
      </div>

      <div className="budget-tip">
        <div className="budget-tip__icon"><WalletCards size={19} /></div>
        <div>
          <strong>A little heads-up, right on time</strong>
          <p>Categories turn amber at 80% of their limit and red when you go over. Adjust a limit or your spending before the month ends.</p>
        </div>
      </div>

      {showEditor && canEdit && <BudgetModal onClose={() => setShowEditor(false)} />}
    </div>
  );
}

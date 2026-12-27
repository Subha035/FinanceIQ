import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle2,
  Target,
  WalletCards,
} from 'lucide-react';
import { CATEGORY_COLORS } from '../../data/categories';
import {
  formatCurrency,
  formatDate,
  getBudgetOverview,
  getGoalProgress,
} from '../../utils/helpers';

export function BudgetSnapshot({ transactions, budgets }) {
  const overview = useMemo(
    () => getBudgetOverview(transactions, budgets),
    [transactions, budgets]
  );
  const isOver = overview.totalRemaining < 0;

  return (
    <section className="snapshot-card" style={{ '--snapshot-color': isOver ? 'var(--danger)' : 'var(--accent-light)' }}>
      <div className="snapshot-card__header">
        <div className="snapshot-card__title-group">
          <div className="snapshot-card__icon"><WalletCards size={18} /></div>
          <div><h3>Budget snapshot</h3><p>Your current monthly plan</p></div>
        </div>
        <Link to="/budgets" className="snapshot-card__link">View <ArrowUpRight size={14} /></Link>
      </div>
      {overview.totalLimit > 0 ? (
        <>
          <div className="snapshot-card__amount">
            <strong>{formatCurrency(overview.totalSpent)}</strong>
            <span>spent of {formatCurrency(overview.totalLimit)}</span>
          </div>
          <div className="progress-track progress-track--large">
            <div className="progress-track__fill" style={{ width: `${overview.percent}%` }} />
          </div>
          <div className="snapshot-card__footer">
            <span>{isOver ? `${formatCurrency(Math.abs(overview.totalRemaining))} over budget` : `${formatCurrency(overview.totalRemaining)} remaining`}</span>
            <span className={isOver ? 'text-danger' : 'text-success'}>
              {isOver ? <><ArrowUpRight size={13} /> Review plan</> : <><CheckCircle2 size={13} /> {overview.percent}% used</>}
            </span>
          </div>
        </>
      ) : (
        <div className="snapshot-card__empty">
          <p>Set category limits to see your spending plan here.</p>
          <Link to="/budgets">Set a budget <ArrowUpRight size={14} /></Link>
        </div>
      )}
    </section>
  );
}

export function GoalSnapshot({ goals }) {
  const goal = goals[0];
  const progress = goal ? getGoalProgress(goal) : null;

  return (
    <section className="snapshot-card" style={{ '--snapshot-color': goal?.color || 'var(--success)' }}>
      <div className="snapshot-card__header">
        <div className="snapshot-card__title-group">
          <div className="snapshot-card__icon"><Target size={18} /></div>
          <div><h3>Goal spotlight</h3><p>{goal ? goal.name : 'Your next milestone'}</p></div>
        </div>
        <Link to="/goals" className="snapshot-card__link">View <ArrowUpRight size={14} /></Link>
      </div>
      {goal ? (
        <>
          <div className="snapshot-card__amount">
            <strong>{formatCurrency(progress.saved)}</strong>
            <span>of {formatCurrency(progress.target)}</span>
          </div>
          <div className="progress-track progress-track--large">
            <div className="progress-track__fill" style={{ width: `${progress.percent}%` }} />
          </div>
          <div className="snapshot-card__footer">
            <span>{progress.remaining > 0 ? `${formatCurrency(progress.remaining)} to go` : 'Goal achieved'}</span>
            <span className={progress.remaining === 0 ? 'text-success' : ''}>{progress.percent}% funded</span>
          </div>
        </>
      ) : (
        <div className="snapshot-card__empty">
          <p>Create a goal to start tracking your progress.</p>
          <Link to="/goals">Create a goal <ArrowUpRight size={14} /></Link>
        </div>
      )}
    </section>
  );
}

export function RecentActivity({ transactions }) {
  const recent = useMemo(
    () => [...transactions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5),
    [transactions]
  );

  return (
    <section className="recent-card">
      <div className="recent-card__header">
        <div><h3>Recent activity</h3><p>Your latest money moves</p></div>
        <Link to="/transactions" className="snapshot-card__link">View all <ArrowUpRight size={14} /></Link>
      </div>
      {recent.length === 0 ? (
        <div className="recent-card__empty">No transactions yet. Add one to get started.</div>
      ) : (
        <div className="recent-list">
          {recent.map((transaction) => {
            const isIncome = transaction.type === 'income';
            const Icon = isIncome ? ArrowUpRight : ArrowDownLeft;
            return (
              <Link to="/transactions" className="recent-row" key={transaction.id}>
                <span
                  className="recent-row__icon"
                  style={{ '--category-color': CATEGORY_COLORS[transaction.category] || (isIncome ? 'var(--success)' : 'var(--danger)') }}
                >
                  <Icon size={16} />
                </span>
                <span className="recent-row__description">
                  <strong>{transaction.description}</strong>
                  <small>{transaction.category} · {formatDate(transaction.date)}</small>
                </span>
                <span className={`recent-row__amount ${isIncome ? 'amount-income' : 'amount-expense'}`}>
                  {isIncome ? '+' : '-'}{formatCurrency(transaction.amount)}
                </span>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}

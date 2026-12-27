import React, { useMemo } from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  ArrowLeftRight,
  ChevronRight,
  LayoutDashboard,
  Lightbulb,
  PiggyBank,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  WalletCards,
  X,
} from 'lucide-react';
import useStore from '../../store/useStore';
import { computeSummary } from '../../utils/helpers';
import './Sidebar.css';

const navGroups = [
  {
    label: 'Overview',
    items: [{ to: '/', icon: LayoutDashboard, label: 'Dashboard' }],
  },
  {
    label: 'Money',
    items: [
      { to: '/transactions', icon: ArrowLeftRight, label: 'Transactions' },
      { to: '/budgets', icon: WalletCards, label: 'Budgets' },
    ],
  },
  {
    label: 'Planning',
    items: [
      { to: '/goals', icon: PiggyBank, label: 'Savings Goals' },
      { to: '/insights', icon: Lightbulb, label: 'Insights' },
    ],
  },
];

export default function Sidebar({ mobileOpen, onClose }) {
  const { role, transactions } = useStore();
  const summary = useMemo(() => computeSummary(transactions), [transactions]);
  const healthScore = Math.max(0, Math.min(100, summary.savingsRate));
  const isAdmin = role === 'admin';

  return (
    <>
      {mobileOpen && (
        <button type="button" className="fx-sidebar-scrim" onClick={onClose} aria-label="Close navigation" />
      )}
      <aside className={`fx-sidebar ${mobileOpen ? 'fx-sidebar--open' : ''}`} aria-label="Sidebar">
        <div className="fx-sidebar__brand">
          <Link to="/" className="fx-brand" onClick={onClose}>
            <span className="fx-brand__mark"><TrendingUp size={21} /></span>
            <span className="fx-brand__copy"><strong>FinanceIQ</strong><small>PERSONAL FINANCE</small></span>
          </Link>
          <button type="button" className="fx-sidebar__close" onClick={onClose} aria-label="Close menu"><X size={19} /></button>
        </div>

        <div className="fx-workspace">
          <span className="fx-workspace__icon"><ShieldCheck size={17} /></span>
          <span><small>WORKSPACE</small><strong>{isAdmin ? 'Admin workspace' : 'Viewer workspace'}</strong></span>
          <i className="fx-workspace__status" />
        </div>

        <nav className="fx-sidebar__nav" aria-label="Main navigation">
          {navGroups.map((group) => (
            <div className="fx-nav-group" key={group.label}>
              <p className="fx-nav-group__label">{group.label}</p>
              {group.items.map(({ to, icon: Icon, label }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={to === '/'}
                  onClick={onClose}
                  className={({ isActive }) => `fx-nav-link ${isActive ? 'fx-nav-link--active' : ''}`}
                >
                  <Icon size={18} />
                  <span>{label}</span>
                  <ChevronRight className="fx-nav-link__arrow" size={14} />
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        <div className="fx-sidebar__bottom">
          <div className="fx-health-card">
            <div className="fx-health-card__top">
              <span><Sparkles size={14} /> Money health</span>
              <strong>{healthScore}%</strong>
            </div>
            <p>{healthScore >= 20 ? 'You’re building a healthy savings habit.' : 'A small plan can make a big difference.'}</p>
            <div className="fx-health-card__track"><span style={{ width: `${healthScore}%` }} /></div>
            <Link to="/insights" onClick={onClose}>View insights <ChevronRight size={13} /></Link>
          </div>
          <div className="fx-sidebar__profile">
            <span className="fx-sidebar__avatar">{isAdmin ? 'A' : 'V'}</span>
            <span className="fx-sidebar__profile-copy"><strong>{isAdmin ? 'Admin user' : 'Viewer user'}</strong><small>{isAdmin ? 'Full access' : 'Read-only access'}</small></span>
            <span className="fx-sidebar__role">{isAdmin ? 'ADMIN' : 'VIEWER'}</span>
          </div>
        </div>
      </aside>
    </>
  );
}

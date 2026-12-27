import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Bell,
  ChevronDown,
  Menu,
  Moon,
  Search,
  ShieldCheck,
  Sun,
} from 'lucide-react';
import useStore from '../../store/useStore';
import { getBudgetOverview } from '../../utils/helpers';
import './Header.css';

const pageNames = {
  '/': 'Dashboard',
  '/transactions': 'Transactions',
  '/budgets': 'Budgets',
  '/goals': 'Savings Goals',
  '/insights': 'Insights',
};

export default function Header({ onMenuToggle }) {
  const { role, setRole, darkMode, toggleDarkMode, transactions, budgets } = useStore();
  const location = useLocation();
  const pageName = pageNames[location.pathname] || 'Dashboard';
  const budgetStatus = getBudgetOverview(transactions, budgets).status;
  const hasBudgetAlert = budgetStatus === 'warning' || budgetStatus === 'over';
  const isAdmin = role === 'admin';

  return (
    <header className="fx-topbar">
      <div className="fx-topbar__left">
        <button type="button" className="fx-icon-button fx-menu-button" onClick={onMenuToggle} aria-label="Open navigation">
          <Menu size={20} />
        </button>
        <div className="fx-breadcrumb">
          <span>FinanceIQ</span><span className="fx-breadcrumb__slash">/</span><strong>{pageName}</strong>
        </div>
      </div>

      <div className="fx-topbar__right">
        <Link to="/transactions" className="fx-search-link" title="Find transactions">
          <Search size={16} /><span>Find transactions</span>
        </Link>
        <Link
          to="/budgets"
          className={`fx-icon-button fx-notification ${hasBudgetAlert ? 'fx-notification--active' : ''}`}
          aria-label={hasBudgetAlert ? 'View budget alerts' : 'View budgets'}
          title={hasBudgetAlert ? 'Budget alerts' : 'Budgets'}
        >
          <Bell size={18} />{hasBudgetAlert && <i className="fx-notification__dot" />}
        </Link>
        <div className="fx-role-select">
          <ShieldCheck size={15} />
          <select aria-label="Switch role" value={role} onChange={(event) => setRole(event.target.value)}>
            <option value="admin">Admin</option>
            <option value="viewer">Viewer</option>
          </select>
          <ChevronDown size={13} />
        </div>
        <button
          type="button"
          className="fx-icon-button fx-theme-button"
          onClick={toggleDarkMode}
          aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          title={darkMode ? 'Light mode' : 'Dark mode'}
        >
          {darkMode ? <Sun size={18} /> : <Moon size={18} />}
        </button>
        <div className="fx-user-chip" title={isAdmin ? 'Admin User' : 'Viewer User'}>
          <span className="fx-user-chip__avatar">{isAdmin ? 'A' : 'V'}</span>
          <span className="fx-user-chip__copy"><strong>{isAdmin ? 'Admin' : 'Viewer'}</strong><small>{isAdmin ? 'Full access' : 'Read only'}</small></span>
        </div>
      </div>
    </header>
  );
}

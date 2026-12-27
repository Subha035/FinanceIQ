import React from 'react';
import { useLocation } from 'react-router-dom';
import { Menu, Sun, Moon, ChevronDown } from 'lucide-react';
import useStore from '../../store/useStore';
import './Header.css';

const pageNames = {
  '/': 'Dashboard',
  '/transactions': 'Transactions',
  '/budgets': 'Budgets',
  '/goals': 'Savings Goals',
  '/insights': 'Insights',
};

export default function Header({ onMenuToggle }) {
  const { role, setRole, darkMode, toggleDarkMode } = useStore();
  const location = useLocation();

  return (
    <header className="header">
      <div className="header-left">
        <button className="header-menu-btn" onClick={onMenuToggle} aria-label="Toggle menu">
          <Menu size={20} />
        </button>
        <div className="header-breadcrumb">
          <span>FinanceIQ</span>
          <span className="breadcrumb-separator">/</span>
          <strong>{pageNames[location.pathname] || 'Dashboard'}</strong>
        </div>
      </div>

      <div className="header-right">
        <div className="role-switcher">
          <span className={`role-dot ${role}`} />
          <select
            id="role-select"
            aria-label="Switch role"
            className="role-select"
            value={role}
            onChange={(event) => setRole(event.target.value)}
          >
            <option value="admin">Admin</option>
            <option value="viewer">Viewer</option>
          </select>
          <ChevronDown size={14} className="role-chevron" />
        </div>

        {role === 'viewer' && <div className="viewer-badge animate-fade">Viewer Mode</div>}

        <button
          className="theme-toggle"
          onClick={toggleDarkMode}
          aria-label="Toggle dark mode"
          title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {darkMode ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        <div className="user-avatar" title={role === 'admin' ? 'Admin User' : 'Viewer User'}>
          {role === 'admin' ? 'A' : 'V'}
        </div>
      </div>
    </header>
  );
}

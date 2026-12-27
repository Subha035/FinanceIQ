import React, { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import useStore from '../../store/useStore';
import './Layout.css';

export default function Layout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { role, darkMode } = useStore();
  const location = useLocation();

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', darkMode ? 'dark' : 'light');
    document.documentElement.setAttribute('data-role', role);
    document.documentElement.style.colorScheme = darkMode ? 'dark' : 'light';
  }, [darkMode, role]);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  return (
    <div
      data-theme={darkMode ? 'dark' : 'light'}
      data-role={role}
      className="fx-app"
    >
      <div className="fx-ambient fx-ambient--one" aria-hidden="true" />
      <div className="fx-ambient fx-ambient--two" aria-hidden="true" />
      <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
      <div className="fx-shell">
        <Header onMenuToggle={() => setMobileOpen((open) => !open)} />
        <main className="fx-content">
          <div className="fx-content__inner">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}

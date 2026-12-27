import React, { useMemo, useState } from 'react';
import { Plus, Search, X, Download } from 'lucide-react';
import useStore from '../store/useStore';
import { exportToCSV, exportToJSON } from '../utils/helpers';
import PageHeader from '../components/layout/PageHeader';
import TransactionTable from '../components/transactions/TransactionTable';
import TransactionModal from '../components/transactions/TransactionModal';
import { ALL_CATEGORIES } from '../data/categories';
import './Pages.css';

const CATEGORIES = ['all', ...ALL_CATEGORIES];

export default function Transactions() {
  const { role, filters, setFilter, resetFilters, getFilteredTransactions, transactions } = useStore();
  const [showAddModal, setShowAddModal] = useState(false);
  const filtered = useMemo(getFilteredTransactions, [getFilteredTransactions, filters, transactions]);
  const hasActiveFilters = filters.search || filters.type !== 'all' || filters.category !== 'all' || filters.dateFrom || filters.dateTo;

  return (
    <div className="page fx-page transactions-page">
      <PageHeader
        eyebrow="MONEY MOVEMENT"
        title="Transactions"
        description={`${filtered.length} transaction${filtered.length !== 1 ? 's' : ''} found`}
        actions={
          <>
            <button className="btn btn-secondary btn-sm" onClick={() => exportToCSV(filtered)}><Download size={14} /> CSV</button>
            <button className="btn btn-secondary btn-sm" onClick={() => exportToJSON(filtered)}><Download size={14} /> JSON</button>
            {role === 'admin' && (
              <button className="btn btn-primary btn-sm" onClick={() => setShowAddModal(true)}><Plus size={15} /> Add transaction</button>
            )}
          </>
        }
      />

      <div className="filters-bar card">
        <div className="filter-row">
          <div className="filter-search">
            <Search size={15} className="filter-search-icon" />
            <input
              className="input"
              style={{ paddingLeft: '2.25rem' }}
              placeholder="Search transactions..."
              aria-label="Search transactions"
              value={filters.search}
              onChange={(event) => setFilter('search', event.target.value)}
            />
          </div>
          <select className="input filter-select" aria-label="Filter by type" value={filters.type} onChange={(event) => setFilter('type', event.target.value)}>
            <option value="all">All Types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
          <select className="input filter-select" aria-label="Filter by category" value={filters.category} onChange={(event) => setFilter('category', event.target.value)}>
            {CATEGORIES.map((category) => <option key={category} value={category}>{category === 'all' ? 'All Categories' : category}</option>)}
          </select>
          <input className="input filter-date" type="date" aria-label="From date" value={filters.dateFrom} onChange={(event) => setFilter('dateFrom', event.target.value)} />
          <input className="input filter-date" type="date" aria-label="To date" value={filters.dateTo} onChange={(event) => setFilter('dateTo', event.target.value)} />
          {hasActiveFilters && <button className="btn btn-ghost btn-sm" onClick={resetFilters}><X size={14} /> Clear</button>}
        </div>
      </div>

      <TransactionTable transactions={filtered} />
      {showAddModal && <TransactionModal transaction={null} onClose={() => setShowAddModal(false)} />}
    </div>
  );
}

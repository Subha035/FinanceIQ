import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, Save, RotateCcw, WalletCards } from 'lucide-react';
import useStore from '../../store/useStore';
import { CATEGORY_COLORS, DEFAULT_BUDGETS, EXPENSE_CATEGORIES } from '../../data/categories';
import './BudgetModal.css';

export default function BudgetModal({ onClose }) {
  const { budgets, setBudgets } = useStore();
  const [form, setForm] = useState(() => Object.fromEntries(
    EXPENSE_CATEGORIES.map((category) => [category, String(budgets[category] ?? '')])
  ));
  const [error, setError] = useState('');

  useEffect(() => {
    const layoutContent = document.querySelector('.layout-content');
    const previousOverflow = layoutContent?.style.overflowY;
    if (layoutContent) layoutContent.style.overflowY = 'hidden';
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      if (layoutContent) layoutContent.style.overflowY = previousOverflow || 'auto';
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  const handleSubmit = (event) => {
    event.preventDefault();
    const values = Object.values(form);
    if (values.some((value) => value !== '' && (!Number.isFinite(Number(value)) || Number(value) < 0))) {
      setError('Budget amounts must be zero or a positive number.');
      return;
    }
    const updates = Object.fromEntries(
      EXPENSE_CATEGORIES.map((category) => [category, Number(form[category]) || 0])
    );
    setBudgets(updates);
    onClose();
  };

  return createPortal(
    <div className="modal-overlay planning-modal-overlay" onClick={(event) => event.target === event.currentTarget && onClose()}>
      <div className="modal planning-modal animate-scale" role="dialog" aria-modal="true" aria-labelledby="budget-modal-title">
        <div className="modal-header">
          <div className="modal-header-left">
            <div className="modal-icon-badge"><WalletCards size={20} /></div>
            <div>
              <h2 className="modal-title" id="budget-modal-title">Edit monthly budgets</h2>
              <p className="planning-modal-subtitle">Set a comfortable limit for each category.</p>
            </div>
          </div>
          <button className="modal-close-btn" onClick={onClose} aria-label="Close budget editor">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="budget-modal-form">
          <div className="budget-modal-note">
            These limits are reused each month. Your spending progress updates automatically from transactions.
          </div>
          <div className="budget-modal-fields">
            {EXPENSE_CATEGORIES.map((category) => (
              <label className="budget-modal-field" key={category}>
                <span className="budget-modal-category">
                  <i style={{ background: CATEGORY_COLORS[category] || 'var(--accent)' }} />
                  {category}
                </span>
                <span className="budget-input">
                  <span>₹</span>
                  <input
                    type="number"
                    min="0"
                    step="100"
                    inputMode="numeric"
                    aria-label={`${category} monthly budget`}
                    value={form[category]}
                    onChange={(event) => setForm((current) => ({ ...current, [category]: event.target.value }))}
                    placeholder="0"
                  />
                </span>
              </label>
            ))}
          </div>

          {error && <div className="form-error-box" role="alert">{error}</div>}

          <div className="planning-modal-footer">
            <button type="button" className="btn btn-ghost" onClick={() => setForm(Object.fromEntries(
              EXPENSE_CATEGORIES.map((category) => [category, String(DEFAULT_BUDGETS[category] || 0)])
            ))}>
              <RotateCcw size={15} /> Use suggested limits
            </button>
            <div className="planning-modal-footer-actions">
              <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
              <button type="submit" className="btn btn-primary"><Save size={15} /> Save budgets</button>
            </div>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}

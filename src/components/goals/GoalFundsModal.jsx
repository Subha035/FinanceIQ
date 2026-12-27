import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Plus, PiggyBank, X } from 'lucide-react';
import useStore from '../../store/useStore';
import { formatCurrency, getGoalProgress } from '../../utils/helpers';
import './GoalsModals.css';

export default function GoalFundsModal({ goal, onClose, onAdded }) {
  const { addGoalFunds } = useStore();
  const [amount, setAmount] = useState('');
  const [error, setError] = useState('');
  const progress = getGoalProgress(goal);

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
    const contribution = Number(amount);
    if (!Number.isFinite(contribution) || contribution <= 0) {
      setError('Enter an amount greater than zero.');
      return;
    }
    if (contribution > progress.remaining) {
      setError(`You only need ${formatCurrency(progress.remaining)} more to finish this goal.`);
      return;
    }
    addGoalFunds(goal.id, contribution);
    onAdded?.(contribution);
    onClose();
  };

  return createPortal(
    <div className="modal-overlay planning-modal-overlay" onClick={(event) => event.target === event.currentTarget && onClose()}>
      <div className="modal goal-funds-modal animate-scale" role="dialog" aria-modal="true" aria-labelledby="goal-funds-title">
        <div className="modal-header">
          <div className="modal-header-left">
            <div className="modal-icon-badge"><PiggyBank size={20} /></div>
            <div>
              <h2 className="modal-title" id="goal-funds-title">Add funds</h2>
              <p className="planning-modal-subtitle">{goal.name}</p>
            </div>
          </div>
          <button className="modal-close-btn" onClick={onClose} aria-label="Close add funds dialog"><X size={20} /></button>
        </div>
        <form onSubmit={handleSubmit} className="goal-funds-form">
          <div className="goal-funds-summary">
            <div><span>Saved so far</span><strong>{formatCurrency(progress.saved)}</strong></div>
            <div><span>Still needed</span><strong>{formatCurrency(progress.remaining)}</strong></div>
          </div>
          <div className="progress-track"><div className="progress-track__fill" style={{ width: `${progress.percent}%` }} /></div>
          <label className="goal-form-field goal-form-field--full">
            <span>Contribution amount</span>
            <div className="goal-currency-input goal-currency-input--large"><span>₹</span><input type="number" min="1" max={progress.remaining} step="100" value={amount} onChange={(event) => { setAmount(event.target.value); setError(''); }} placeholder="0" autoFocus /></div>
          </label>
          <p className="goal-funds-note">This updates your goal progress. It does not create a transaction or change your balance.</p>
          {error && <div className="form-error-box" role="alert">{error}</div>}
          <div className="planning-modal-footer">
            <span />
            <div className="planning-modal-footer-actions">
              <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
              <button type="submit" className="btn btn-primary"><Plus size={15} /> Add to goal</button>
            </div>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}

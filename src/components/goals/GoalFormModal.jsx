import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Save, Target, X } from 'lucide-react';
import useStore from '../../store/useStore';
import { formatCurrency, toDateInputValue } from '../../utils/helpers';
import { GOAL_COLORS, GOAL_ICON_OPTIONS } from './goalOptions';
import './GoalsModals.css';

function defaultTargetDate() {
  const date = new Date();
  date.setFullYear(date.getFullYear() + 1);
  return toDateInputValue(date);
}

export default function GoalFormModal({ goal, onClose }) {
  const { addGoal, updateGoal } = useStore();
  const isEdit = Boolean(goal);
  const [form, setForm] = useState(() => ({
    name: goal?.name || '',
    target: goal ? String(goal.target) : '',
    saved: goal ? String(goal.saved) : '0',
    targetDate: goal?.targetDate || defaultTargetDate(),
    icon: goal?.icon || 'target',
    color: goal?.color || GOAL_COLORS[0],
  }));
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

  const updateField = (field, value) => setForm((current) => ({ ...current, [field]: value }));

  const handleSubmit = (event) => {
    event.preventDefault();
    const target = Number(form.target);
    const saved = Number(form.saved);
    if (!form.name.trim()) { setError('Give your goal a name.'); return; }
    if (!Number.isFinite(target) || target <= 0) { setError('Enter a target amount greater than zero.'); return; }
    if (!Number.isFinite(saved) || saved < 0) { setError('Saved amount must be zero or a positive number.'); return; }
    if (saved > target) { setError('Saved amount cannot be more than the target.'); return; }
    if (!form.targetDate) { setError('Choose a target date.'); return; }

    const payload = {
      name: form.name.trim(),
      target,
      saved,
      targetDate: form.targetDate,
      icon: form.icon,
      color: form.color,
    };
    if (isEdit) updateGoal(goal.id, payload);
    else addGoal(payload);
    onClose();
  };

  return createPortal(
    <div className="modal-overlay planning-modal-overlay" onClick={(event) => event.target === event.currentTarget && onClose()}>
      <div className="modal planning-modal goal-form-modal animate-scale" role="dialog" aria-modal="true" aria-labelledby="goal-form-title">
        <div className="modal-header">
          <div className="modal-header-left">
            <div className="modal-icon-badge"><Target size={20} /></div>
            <div>
              <h2 className="modal-title" id="goal-form-title">{isEdit ? 'Edit savings goal' : 'Create a savings goal'}</h2>
              <p className="planning-modal-subtitle">Turn a future plan into a visible milestone.</p>
            </div>
          </div>
          <button className="modal-close-btn" onClick={onClose} aria-label="Close goal editor"><X size={20} /></button>
        </div>
        <form onSubmit={handleSubmit} className="goal-form">
          <label className="goal-form-field goal-form-field--full">
            <span>Goal name</span>
            <input className="input" value={form.name} onChange={(event) => updateField('name', event.target.value)} placeholder="e.g. Emergency fund" autoFocus />
          </label>
          <div className="goal-form-row">
            <label className="goal-form-field">
              <span>Target amount</span>
              <div className="goal-currency-input"><span>₹</span><input type="number" min="1" step="100" value={form.target} onChange={(event) => updateField('target', event.target.value)} placeholder="50000" /></div>
            </label>
            <label className="goal-form-field">
              <span>Already saved</span>
              <div className="goal-currency-input"><span>₹</span><input type="number" min="0" step="100" value={form.saved} onChange={(event) => updateField('saved', event.target.value)} placeholder="0" /></div>
            </label>
          </div>
          <label className="goal-form-field goal-form-field--full">
            <span>Target date</span>
            <input className="input" type="date" value={form.targetDate} onChange={(event) => updateField('targetDate', event.target.value)} />
          </label>
          <label className="goal-form-field goal-form-field--full">
            <span>Icon</span>
            <select className="input" value={form.icon} onChange={(event) => updateField('icon', event.target.value)}>
              {GOAL_ICON_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
            </select>
          </label>
          <div className="goal-form-field goal-form-field--full">
            <span>Accent colour</span>
            <div className="goal-color-options">
              {GOAL_COLORS.map((color) => (
                <button
                  type="button"
                  key={color}
                  className={`goal-color-option ${form.color === color ? 'goal-color-option--active' : ''}`}
                  style={{ '--swatch': color }}
                  onClick={() => updateField('color', color)}
                  aria-label={`Use ${color} accent`}
                  aria-pressed={form.color === color}
                />
              ))}
            </div>
          </div>
          {form.target > 0 && (
            <div className="goal-form-preview">
              <Target size={16} />
              <span>Progress preview: <strong>{formatCurrency(Number(form.saved) || 0)} of {formatCurrency(Number(form.target) || 0)}</strong></span>
            </div>
          )}
          {error && <div className="form-error-box" role="alert">{error}</div>}
          <div className="planning-modal-footer">
            <span className="goal-form-note">Saved on this device</span>
            <div className="planning-modal-footer-actions">
              <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
              <button type="submit" className="btn btn-primary"><Save size={15} /> {isEdit ? 'Save changes' : 'Create goal'}</button>
            </div>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}

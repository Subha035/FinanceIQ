import React, { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Gift,
  GraduationCap,
  HeartPulse,
  Home,
  Laptop,
  Pencil,
  PiggyBank,
  Plane,
  Plus,
  Shield,
  Sparkles,
  Target,
  Trash2,
  Trophy,
} from 'lucide-react';
import useStore from '../store/useStore';
import {
  formatCurrency,
  formatDate,
  getGoalMonthlyContribution,
  getGoalProgress,
  getGoalSummary,
} from '../utils/helpers';
import GoalFormModal from '../components/goals/GoalFormModal';
import GoalFundsModal from '../components/goals/GoalFundsModal';
import './Goals.css';

const goalIcons = {
  target: Target,
  shield: Shield,
  plane: Plane,
  laptop: Laptop,
  home: Home,
  heart: HeartPulse,
  graduation: GraduationCap,
  gift: Gift,
};

export default function Goals() {
  const { goals, role, deleteGoal } = useStore();
  const [showForm, setShowForm] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);
  const [fundsGoal, setFundsGoal] = useState(null);
  const [notice, setNotice] = useState('');
  const canEdit = role === 'admin';
  const summary = useMemo(() => getGoalSummary(goals), [goals]);
  const monthlyNeeded = useMemo(
    () => goals.reduce((total, goal) => total + getGoalMonthlyContribution(goal), 0),
    [goals]
  );
  const completedCount = goals.filter((goal) => getGoalProgress(goal).remaining === 0).length;

  useEffect(() => {
    if (!notice) return undefined;
    const timeout = setTimeout(() => setNotice(''), 3500);
    return () => clearTimeout(timeout);
  }, [notice]);

  const openEdit = (goal) => {
    setEditingGoal(goal);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingGoal(null);
  };

  const handleDelete = (goal) => {
    if (window.confirm(`Delete the “${goal.name}” savings goal?`)) {
      deleteGoal(goal.id);
      setNotice(`Deleted “${goal.name}”.`);
    }
  };

  return (
    <div className="page goals-page">
      <div className="page-header">
        <div>
          <p className="eyebrow"><Sparkles size={13} /> MAKE ROOM FOR WHAT MATTERS</p>
          <h1 className="page-title">Savings goals</h1>
          <p className="page-subtitle">Small contributions today. Meaningful moments tomorrow.</p>
        </div>
        <div className="page-actions">
          {canEdit ? (
            <button className="btn btn-primary btn-sm" onClick={() => setShowForm(true)}>
              <Plus size={15} /> New goal
            </button>
          ) : (
            <span className="read-only-badge">Read-only</span>
          )}
        </div>
      </div>

      <section className="goals-hero">
        <div className="goals-hero__orb goals-hero__orb--one" aria-hidden="true" />
        <div className="goals-hero__orb goals-hero__orb--two" aria-hidden="true" />
        <div className="goals-hero__copy">
          <div className="goals-hero__kicker"><Trophy size={15} /> YOUR FUTURE, FUNDED</div>
          <h2>{formatCurrency(summary.totalSaved)} <span>saved so far</span></h2>
          <p>{summary.count > 0 ? `You’re making progress on ${summary.count} goal${summary.count === 1 ? '' : 's'}. Keep the momentum going.` : 'Create your first goal and give your savings a destination.'}</p>
          <div className="goals-hero__stats">
            <div><span>Total target</span><strong>{formatCurrency(summary.totalTarget)}</strong></div>
            <div><span>Suggested / month</span><strong>{formatCurrency(monthlyNeeded)}</strong></div>
            <div><span>Completed</span><strong>{completedCount}<small> / {summary.count}</small></strong></div>
          </div>
        </div>
        <div
          className="goal-progress-ring"
          style={{ '--goal-progress': `${summary.percent * 3.6}deg` }}
          role="progressbar"
          aria-valuenow={summary.percent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Overall savings goal progress"
        >
          <div><strong>{summary.percent}%</strong><span>funded</span></div>
        </div>
      </section>

      {goals.length === 0 ? (
        <div className="empty-state card goals-empty">
          <div className="goals-empty__icon"><PiggyBank size={30} /></div>
          <h2>Give your savings a purpose</h2>
          <p>Create a goal for an emergency fund, a trip, or something you’ve been working toward.</p>
          {canEdit && <button className="btn btn-primary" onClick={() => setShowForm(true)}><Plus size={16} /> Create your first goal</button>}
        </div>
      ) : (
        <>
          <div className="goals-section-heading">
            <div><h2>Your goals</h2><p>A clear view of every milestone</p></div>
            <span>{summary.percent}% of your total target funded</span>
          </div>
          <div className="goals-grid">
            {goals.map((goal) => {
              const progress = getGoalProgress(goal);
              const GoalIcon = goalIcons[goal.icon] || Target;
              const monthly = getGoalMonthlyContribution(goal);
              const complete = progress.remaining === 0;
              return (
                <article
                  className={`goal-card ${complete ? 'goal-card--complete' : ''}`}
                  key={goal.id}
                  style={{ '--goal-color': goal.color || 'var(--accent)' }}
                >
                  <div className="goal-card__top">
                    <div className="goal-card__identity">
                      <div className="goal-card__icon"><GoalIcon size={21} /></div>
                      <div>
                        <h3>{goal.name}</h3>
                        <p><Calendar size={12} /> {formatDate(goal.targetDate)}</p>
                      </div>
                    </div>
                    {canEdit && (
                      <div className="goal-card__edit-actions">
                        <button type="button" onClick={() => openEdit(goal)} aria-label={`Edit ${goal.name}`} title="Edit goal"><Pencil size={14} /></button>
                        <button type="button" onClick={() => handleDelete(goal)} aria-label={`Delete ${goal.name}`} title="Delete goal"><Trash2 size={14} /></button>
                      </div>
                    )}
                  </div>

                  <div className="goal-card__amounts">
                    <strong>{formatCurrency(progress.saved)}</strong>
                    <span>of {formatCurrency(progress.target)}</span>
                  </div>
                  <div className="progress-track progress-track--goal">
                    <div className="progress-track__fill" style={{ width: `${progress.percent}%` }} />
                  </div>
                  <div className="goal-card__progress-meta">
                    <span>{progress.percent}% funded</span>
                    <span className={complete ? 'text-success' : ''}>{complete ? 'Goal achieved!' : `${formatCurrency(progress.remaining)} to go`}</span>
                  </div>
                  <div className="goal-card__footer">
                    <span className="goal-card__monthly">
                      {complete ? <><CheckCircle2 size={14} /> Completed</> : <><Trophy size={13} /> ~{formatCurrency(monthly)}/month</>}
                    </span>
                    {canEdit && !complete && (
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => setFundsGoal(goal)}>
                        <Plus size={14} /> Add funds
                      </button>
                    )}
                    {complete && canEdit && <span className="goal-card__complete-badge"><Trophy size={13} /> Complete</span>}
                    {!canEdit && <span className="goal-card__viewer">Viewer access</span>}
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}

      <div className="goals-note">
        <PiggyBank size={18} />
        <p><strong>Goal contributions stay separate.</strong> Add funds here to track progress without creating an expense or changing your transaction balance.</p>
      </div>

      {notice && <div className="toast animate-fade" role="status"><CheckCircle2 size={16} />{notice}</div>}
      {showForm && canEdit && <GoalFormModal goal={editingGoal} onClose={closeForm} />}
      {fundsGoal && canEdit && (
        <GoalFundsModal
          goal={goals.find((goal) => goal.id === fundsGoal.id) || fundsGoal}
          onClose={() => setFundsGoal(null)}
          onAdded={(amount) => setNotice(`Added ${formatCurrency(amount)} to “${fundsGoal.name}”.`)}
        />
      )}
    </div>
  );
}

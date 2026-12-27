import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import './SummaryCard.css';

export default function SummaryCard({
  title,
  value,
  change,
  changeLabel = 'vs last month',
  icon: Icon,
  color,
  index,
  footer,
  goodTrend = 'up',
}) {
  const trend = change > 0 ? 'up' : change < 0 ? 'down' : 'neutral';
  const TrendIcon = trend === 'up' ? TrendingUp : trend === 'down' ? TrendingDown : Minus;
  const isGood = trend === 'neutral' || (goodTrend === 'down' ? change <= 0 : change >= 0);
  const changeClass = trend === 'neutral' ? 'neutral' : isGood ? 'good' : 'bad';

  return (
    <div
      className="fx-metric-card animate-fade"
      style={{ '--metric-color': color, animationDelay: `${index * 0.06}s` }}
    >
      <div className="fx-metric-card__top">
        <span className="fx-metric-card__title">{title}</span>
        <span className="fx-metric-card__icon">{Icon && <Icon size={18} />}</span>
      </div>
      <div className="fx-metric-card__value">{value}</div>
      <div className="fx-metric-card__bottom">
        {change !== undefined ? (
          <span className={`fx-metric-card__change fx-metric-card__change--${changeClass}`}>
            <TrendIcon size={13} /> {Math.abs(change)}% <small>{changeLabel}</small>
          </span>
        ) : (
          <span className="fx-metric-card__footer">{footer}</span>
        )}
        <span className="fx-metric-card__dot" />
      </div>
    </div>
  );
}

import React from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { formatCurrency } from '../../utils/helpers';
import './Charts.css';

const COLORS = ['#818cf8', '#34d399', '#f59e0b', '#fb7185', '#38bdf8', '#a78bfa', '#ec4899', '#22d3ee', '#84cc16'];

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <div className="chart-tooltip">
        <p className="chart-tooltip__label">{payload[0].name}</p>
        <p style={{ color: payload[0].payload.fill }} className="chart-tooltip__item">
          {formatCurrency(payload[0].value)} ({payload[0].payload.percent}%)
        </p>
      </div>
    );
  }
  return null;
};

export default function SpendingPieChart({ data }) {
  const total = data.reduce((sum, item) => sum + item.value, 0);
  const enriched = data.map((item, index) => ({
    ...item,
    fill: COLORS[index % COLORS.length],
    percent: total > 0 ? ((item.value / total) * 100).toFixed(1) : 0,
  }));

  return (
    <div className="chart-card animate-fade" style={{ animationDelay: '0.15s' }}>
      <div className="chart-header">
        <div>
          <h3 className="chart-title">Spending breakdown</h3>
          <p className="chart-subtitle">This month · by category</p>
        </div>
        <span className="chart-period-badge">NOW</span>
      </div>
      {data.length === 0 ? (
        <div className="empty-state chart-empty">No expense data this month</div>
      ) : (
        <div className="pie-chart-wrap">
          <ResponsiveContainer width="100%" height={320}>
            <PieChart>
              <Pie
                data={enriched}
                cx="50%"
                cy="45%"
                innerRadius={62}
                outerRadius={84}
                paddingAngle={3}
                dataKey="value"
                stroke="none"
              >
                {enriched.map((entry) => <Cell key={entry.name} fill={entry.fill} />)}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend
                layout="horizontal"
                verticalAlign="bottom"
                align="center"
                iconType="circle"
                iconSize={8}
                wrapperStyle={{ paddingTop: '1.25rem' }}
                formatter={(value, entry) => (
                  <span style={{ color: 'var(--text-secondary)', fontSize: '11px', fontWeight: 500 }}>
                    {value} <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>({entry.payload.percent}%)</span>
                  </span>
                )}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="pie-chart-total"><span>Total spent</span><strong>{formatCurrency(total)}</strong></div>
        </div>
      )}
    </div>
  );
}

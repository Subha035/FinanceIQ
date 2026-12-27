import React from 'react';

export default function PageHeader({ eyebrow, title, description, actions, badge }) {
  return (
    <div className="page-header fx-page-header">
      <div className="fx-page-header__copy">
        {eyebrow && <p className="fx-eyebrow">{eyebrow}</p>}
        <div className="fx-title-line">
          <h1 className="page-title">{title}</h1>
          {badge}
        </div>
        {description && <p className="page-subtitle">{description}</p>}
      </div>
      {actions && <div className="page-actions fx-page-header__actions">{actions}</div>}
    </div>
  );
}

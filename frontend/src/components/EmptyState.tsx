import type { ReactNode } from 'react';

export interface EmptyStateProps {
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="tt-empty">
      <h2 className="type-card-title">{title}</h2>
      <p className="type-small">{description}</p>
      {action ? <div>{action}</div> : null}
    </div>
  );
}

export interface ErrorBannerProps {
  title: string;
  message: string;
  action?: ReactNode;
}

export function ErrorBanner({ title, message, action }: ErrorBannerProps) {
  return (
    <div className="tt-error-banner" role="alert">
      <div className="stack-xs">
        <strong>{title}</strong>
        <span className="type-small" style={{ color: 'var(--ink)' }}>
          {message}
        </span>
      </div>
      {action ? <div>{action}</div> : null}
    </div>
  );
}

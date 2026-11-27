import type { ReactNode } from 'react';

export type StatusTone = 'green' | 'amber' | 'blue' | 'red' | 'neutral';

export interface StatusBadgeProps {
  tone: StatusTone;
  children: ReactNode;
}

export function StatusBadge({ tone, children }: StatusBadgeProps) {
  return (
    <span className={`tt-badge tt-badge--${tone}`}>
      <span className="tt-badge__dot" aria-hidden="true" />
      <span>{children}</span>
    </span>
  );
}

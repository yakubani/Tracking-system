import type { ReactNode } from 'react';

export type AlertVariant = 'amber' | 'red' | 'blue' | 'green';

export interface AlertProps {
  variant?: AlertVariant;
  title?: string;
  children: ReactNode;
}

export function Alert({ variant = 'amber', title, children }: AlertProps) {
  const role = variant === 'amber' || variant === 'red' ? 'alert' : 'status';
  return (
    <div className={`tt-alert tt-alert--${variant}`} role={role}>
      {title ? <div className="tt-alert__title">{title}</div> : null}
      <div>{children}</div>
    </div>
  );
}

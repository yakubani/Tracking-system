import { useId, type ButtonHTMLAttributes, type ReactNode } from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'danger';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: 'md' | 'sm';
  /** Required explanation shown next to the button whenever it is disabled */
  disabledReason?: string;
  children: ReactNode;
}

export function Button({
  variant = 'primary',
  size = 'md',
  disabled,
  disabledReason,
  className = '',
  type = 'button',
  children,
  ...rest
}: ButtonProps) {
  const reasonId = useId();
  const classes = [
    'tt-button',
    `tt-button--${variant}`,
    size === 'sm' ? 'tt-button--sm' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const showReason = Boolean(disabled && disabledReason);

  return (
    <span className="tt-button-group">
      <button
        type={type}
        disabled={disabled}
        className={classes}
        aria-describedby={showReason ? reasonId : rest['aria-describedby']}
        {...rest}
      >
        {children}
      </button>
      {showReason ? (
        <span id={reasonId} className="tt-button__reason">
          {disabledReason}
        </span>
      ) : null}
    </span>
  );
}

import type { ReactNode } from 'react';
import { formatUsdc } from '../lib/format';

export type Tone = 'ok' | 'wait' | 'info' | 'bad' | 'plain';

export function Badge({ tone = 'plain', children }: { tone?: Tone; children: ReactNode }) {
  return <span className={`pg-badge pg-badge--${tone}`}>{children}</span>;
}

export function Tranche({
  budget,
  withdrawn,
  spent,
}: {
  budget: number;
  withdrawn: number;
  spent: number;
}) {
  const pct = (n: number) => (budget > 0 ? Math.min(100, (n / budget) * 100) : 0);
  return (
    <div
      className="pg-tranche"
      role="img"
      aria-label={`${formatUsdc(withdrawn)} of ${formatUsdc(budget)} withdrawn, ${formatUsdc(spent)} documented as spent`}
    >
      <b style={{ width: `${pct(withdrawn)}%` }} />
      <u style={{ width: `${pct(spent)}%` }} />
    </div>
  );
}

export function Kpi({ value, label }: { value: string; label: string }) {
  return (
    <div className="card pg-kpi">
      <strong>{value}</strong>
      <span>{label}</span>
    </div>
  );
}

export function Tabs<T extends string>({
  tabs,
  value,
  onChange,
}: {
  tabs: { id: T; label: string; count?: number }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className="pg-tabs" role="tablist">
      {tabs.map((t) => (
        <button
          key={t.id}
          role="tab"
          aria-selected={value === t.id}
          className="pg-tab"
          onClick={() => onChange(t.id)}
        >
          {t.label}
          {t.count ? ` (${t.count})` : ''}
        </button>
      ))}
    </div>
  );
}

export function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <label className="pg-field">
      <span>{label}</span>
      {children}
      {error && (
        <span className="pg-error" role="alert">
          {error}
        </span>
      )}
    </label>
  );
}

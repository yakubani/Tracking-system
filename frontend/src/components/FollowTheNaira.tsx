import { formatNairaEstimate, formatUsdc } from '../lib/format';
import type { ExpenseRecord } from '../lib/seedData';

export interface FollowTheNairaProps {
  raised: number;
  withdrawn: number;
  spent: number;
  expenses: ExpenseRecord[];
}

const EXPENSE_COLORS: Record<ExpenseRecord['expenseType'], string> = {
  Materials: 'var(--green)',
  Labour: 'var(--blue)',
  Equipment: 'var(--amber)',
  Logistics: 'var(--muted)',
};

export function FollowTheNaira({ raised, withdrawn, spent, expenses }: FollowTheNairaProps) {
  const byType = expenses.reduce<Record<string, number>>((acc, item) => {
    acc[item.expenseType] = (acc[item.expenseType] ?? 0) + item.amount;
    return acc;
  }, {});

  const segments = (['Materials', 'Labour', 'Equipment', 'Logistics'] as const)
    .map((type) => ({
      type,
      amount: byType[type] ?? 0,
      pct: spent > 0 ? Math.round(((byType[type] ?? 0) / spent) * 100) : 0,
    }))
    .filter((seg) => seg.amount > 0);

  return (
    <section className="card stack-md" aria-labelledby="follow-the-naira-title">
      <div className="stack-xs">
        <h2 id="follow-the-naira-title" className="type-section-title">
          Follow the naira
        </h2>
        <p className="type-small">
          Funds move from donor escrow to the NGO only after verified milestone approvals and
          documented receipts.
        </p>
      </div>

      <div className="tt-follow-grid">
        <div className="tt-follow-col">
          <span className="tt-follow-col__label">Donated</span>
          <strong className="tt-follow-col__amount">{formatUsdc(raised)}</strong>
          <span className="type-small">{formatNairaEstimate(raised)}</span>
          <span className="tt-follow-col__caption">Received in contract escrow</span>
        </div>

        <div className="tt-follow-col">
          <span className="tt-follow-col__label">Withdrawn</span>
          <strong className="tt-follow-col__amount">{formatUsdc(withdrawn)}</strong>
          <span className="type-small">{formatNairaEstimate(withdrawn)}</span>
          <span className="tt-follow-col__caption">Released after reviewer approval</span>
        </div>

        <div className="tt-follow-col">
          <span className="tt-follow-col__label">Spent</span>
          <strong className="tt-follow-col__amount">{formatUsdc(spent)}</strong>
          <span className="type-small">{formatNairaEstimate(spent)}</span>
          <span className="tt-follow-col__caption">Backed by uploaded receipts</span>
        </div>
      </div>

      {segments.length > 0 ? (
        <div className="stack-sm">
          <span className="type-small" style={{ color: 'var(--ink)', fontWeight: 600 }}>
            Spending breakdown by expense type
          </span>
          <div
            className="tt-segmented-bar"
            role="img"
            aria-label="Spending breakdown by expense type"
          >
            {segments.map((seg) => (
              <div
                key={seg.type}
                style={{
                  width: `${seg.pct}%`,
                  backgroundColor: EXPENSE_COLORS[seg.type],
                }}
                title={`${seg.type}: ${formatUsdc(seg.amount)} (${seg.pct}%)`}
              />
            ))}
          </div>
          <div className="row-wrap" style={{ gap: 'var(--space-4)' }}>
            {segments.map((seg) => (
              <span key={seg.type} className="tt-tranche__legend-item type-small">
                <span
                  aria-hidden="true"
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: 2,
                    backgroundColor: EXPENSE_COLORS[seg.type],
                    display: 'inline-block',
                  }}
                />
                <span>
                  {seg.type}: {formatUsdc(seg.amount)} ({seg.pct}%)
                </span>
              </span>
            ))}
          </div>
        </div>
      ) : (
        <p className="type-small">No documented expenses recorded yet.</p>
      )}
    </section>
  );
}

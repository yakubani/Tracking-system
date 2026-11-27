import { useEffect, useState } from 'react';

import { formatNairaEstimate, formatUsdc } from '../lib/format';

export interface TrancheBarProps {
  budget: number;
  withdrawn: number;
  spent: number;
  /** Shows the amber hint when a finished milestone has undocumented spending */
  isFinished?: boolean;
  /** Accessible description prefix */
  label?: string;
  /** Show compact amounts beside the legend */
  showAmounts?: boolean;
}

function clampPct(value: number, total: number): number {
  if (total <= 0 || value <= 0) {
    return 0;
  }
  return Math.min(100, Math.round((value / total) * 1000) / 10);
}

export function TrancheBar({
  budget,
  withdrawn,
  spent,
  isFinished = false,
  label = 'Milestone funds',
  showAmounts = true,
}: TrancheBarProps) {
  const targetWithdrawnPct = clampPct(withdrawn, budget);
  const targetSpentPct = clampPct(spent, budget);

  // Animate once on first render; CSS disables transition under prefers-reduced-motion.
  const [animated, setAnimated] = useState(false);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      setAnimated(true);
    });
    return () => window.cancelAnimationFrame(id);
  }, []);

  const withdrawnWidth = animated ? targetWithdrawnPct : 0;
  const spentWidth = animated ? targetSpentPct : 0;
  const undocumented = Math.max(0, withdrawn - spent);
  const showUndocumentedHint = isFinished && undocumented > 0;

  return (
    <div className="tt-tranche">
      <div
        className="tt-tranche__track"
        role="img"
        aria-label={`${label}: ${formatUsdc(withdrawn)} withdrawn of ${formatUsdc(budget)} budget; ${formatUsdc(spent)} shown as spent with receipts.`}
      >
        <div
          className={`tt-tranche__withdrawn ${withdrawnWidth === 0 ? 'tt-tranche__withdrawn--empty' : ''}`}
          style={{ width: `${withdrawnWidth}%` }}
        />
        <div className="tt-tranche__spent" style={{ width: `${spentWidth}%` }} />
      </div>

      <div className="tt-tranche__legend">
        <span className="tt-tranche__legend-item">
          <span className="tt-tranche__swatch-withdrawn" aria-hidden="true" />
          <span>Withdrawn{showAmounts ? ` (${formatUsdc(withdrawn)})` : ''}</span>
        </span>
        <span className="tt-tranche__legend-item">
          <span className="tt-tranche__swatch-spent" aria-hidden="true" />
          <span>Shown as spent, with receipts{showAmounts ? ` (${formatUsdc(spent)})` : ''}</span>
        </span>
      </div>

      {showUndocumentedHint ? (
        <div className="tt-tranche__hint">
          {formatNairaEstimate(undocumented, { includeAbout: false })} still to be documented
        </div>
      ) : null}
    </div>
  );
}

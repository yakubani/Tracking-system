import { formatUsdc } from '../lib/format';

export interface FundingProgressBarProps {
  label: string;
  raised: number;
  goal: number;
}

export function FundingProgressBar({ label, raised, goal }: FundingProgressBarProps) {
  const percent = goal > 0 ? Math.min(100, Math.max(0, Math.round((raised / goal) * 100))) : 0;

  return (
    <div className="tt-funding-progress">
      <div
        className="tt-funding-progress__track"
        role="progressbar"
        aria-label={`${label} funding progress`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        aria-valuetext={`${formatUsdc(raised)} raised of ${formatUsdc(goal)} goal`}
      >
        <span style={{ width: `${percent}%` }} />
      </div>
      <div className="tt-funding-progress__meta">
        <span>
          <strong>{formatUsdc(raised)}</strong> raised of {formatUsdc(goal)}
        </span>
        <strong>{percent}% funded</strong>
      </div>
    </div>
  );
}

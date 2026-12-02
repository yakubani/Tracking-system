import type { ProjectSummary } from '../lib/seedData';

export interface MilestoneProgressBarProps {
  label: string;
  milestones: ProjectSummary['milestones'];
}

export function MilestoneProgressBar({ label, milestones }: MilestoneProgressBarProps) {
  const released = milestones.filter((milestone) => milestone.status === 'Withdrawn').length;
  const total = milestones.length;
  const percent = total > 0 ? Math.round((released / total) * 100) : 0;

  return (
    <div className="tt-funding-progress tt-milestone-progress">
      <div
        className="tt-funding-progress__track"
        role="progressbar"
        aria-label={`${label} milestone progress`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        aria-valuetext={`${released} of ${total} milestones released`}
      >
        <span style={{ width: `${percent}%` }} />
      </div>
      <div className="tt-funding-progress__meta">
        <span>
          <strong>{released} of {total}</strong> milestones released
        </span>
        <strong>{percent}% complete</strong>
      </div>
    </div>
  );
}

import { formatUsdc } from '../lib/format';
import type { MilestoneItem, MilestoneStatus } from '../lib/seedData';
import { Button } from './Button';
import { StatusBadge, type StatusTone } from './StatusBadge';
import { TrancheBar } from './TrancheBar';
import { DonateDialog } from './DonateDialog';
import type { ProjectSummary } from '../lib/seedData';

export interface MilestoneTimelineProps {
  milestones: MilestoneItem[];
  canSponsor?: boolean;
  onSponsorMilestone?: (milestone: MilestoneItem) => void;
  project?: ProjectSummary;
}

function getStatusBadge(
  status: MilestoneStatus,
  withdrawn: number,
  spent: number,
): {
  tone: StatusTone;
  label: string;
} {
  switch (status) {
    case 'Withdrawn':
      return withdrawn > spent
        ? { tone: 'amber', label: 'Withdrawn · receipts pending' }
        : { tone: 'green', label: 'Withdrawn · fully documented' };
    case 'Approved':
      return { tone: 'green', label: 'Approved · ready to withdraw' };
    case 'Submitted':
      return { tone: 'amber', label: 'Evidence under review' };
    case 'Rejected':
      return { tone: 'red', label: 'Evidence rejected' };
    case 'Pending':
    default:
      return { tone: 'neutral', label: 'Pending' };
  }
}

function getDotClass(status: MilestoneStatus): string {
  switch (status) {
    case 'Withdrawn':
      return 'tt-timeline__dot--green';
    case 'Submitted':
    case 'Approved':
      return 'tt-timeline__dot--amber';
    case 'Rejected':
      return 'tt-timeline__dot--red';
    case 'Pending':
    default:
      return 'tt-timeline__dot--grey';
  }
}

export function MilestoneTimeline({
  milestones,
  canSponsor = false,
  onSponsorMilestone,
  project,
}: MilestoneTimelineProps) {
  return (
    <section className="card stack-md" aria-labelledby="milestones-title">
      <h2 id="milestones-title" className="type-section-title">
        Milestones
      </h2>

      <ol className="tt-timeline">
        {milestones.map((milestone) => {
          const badge = getStatusBadge(milestone.status, milestone.withdrawn, milestone.spent);
          const sponsorEligible =
            canSponsor && milestone.status !== 'Withdrawn' && Boolean(onSponsorMilestone);

          return (
            <li key={milestone.index} className="tt-timeline__item">
              <span
                className={`tt-timeline__dot ${getDotClass(milestone.status)}`}
                aria-hidden="true"
              />
              <div className="tt-timeline__content stack-sm">
                <div className="tt-timeline__header">
                  <div className="stack-xs">
                    <h3 className="type-card-title">
                      {milestone.index + 1}. {milestone.title} · {formatUsdc(milestone.amount)}
                    </h3>
                    <p className="type-small">{milestone.description}</p>
                  </div>
                  <StatusBadge tone={badge.tone}>{badge.label}</StatusBadge>
                </div>

                <TrancheBar
                  budget={milestone.amount}
                  withdrawn={milestone.withdrawn}
                  spent={milestone.spent}
                  isFinished={milestone.status === 'Withdrawn'}
                  label={`Milestone ${milestone.index + 1}: ${milestone.title}`}
                />

                <div className="tt-timeline__footer">
                  <span className="type-small">{milestone.detailLine}</span>
                  {sponsorEligible && project ? (
                    <DonateDialog
                      project={project}
                      milestoneIndex={milestone.index}
                      label="Sponsor this milestone"
                    />
                  ) : sponsorEligible ? (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => onSponsorMilestone?.(milestone)}
                    >
                      Sponsor this milestone
                    </Button>
                  ) : null}
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

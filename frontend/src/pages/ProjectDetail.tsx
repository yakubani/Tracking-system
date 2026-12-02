import { Link, useParams } from 'react-router-dom';

import { Alert } from '../components/Alert';
import { Button } from '../components/Button';
import { EmptyState, ErrorBanner } from '../components/EmptyState';
import { FollowTheNaira } from '../components/FollowTheNaira';
import { FundingProgressBar } from '../components/FundingProgressBar';
import { MilestoneProgressBar } from '../components/MilestoneProgressBar';
import { MilestoneTimeline } from '../components/MilestoneTimeline';
import { SpendingTable } from '../components/SpendingTable';
import { StatusBadge } from '../components/StatusBadge';
import { useProject } from '../hooks/useProject';
import { useToast } from '../hooks/useToast';
import { formatDaysLeft, formatNairaEstimate, formatUsdc } from '../lib/format';
import { DonateDialog } from '../components/DonateDialog';
import { ReportDialog } from '../components/ReportDialog';

export function ProjectDetail() {
  const { id } = useParams<{ id: string }>();
  const { data: project, isLoading, isError, refetch } = useProject(id);
  const { showToast } = useToast();

  if (isError) {
    return (
      <main className="page-shell">
        <ErrorBanner
          title="Could not load project"
          message="Check your connection and try loading this project again."
          action={
            <Button variant="secondary" onClick={() => void refetch()}>
              Try again
            </Button>
          }
        />
      </main>
    );
  }

  if (isLoading) {
    return (
      <main className="page-shell stack-lg" aria-label="Loading project">
        <div className="card stack-md" aria-hidden="true">
          <div className="tt-skeleton-line" style={{ width: '30%' }} />
          <div className="tt-skeleton-line" style={{ width: '65%', height: 32 }} />
          <div className="tt-skeleton-line" style={{ width: '90%' }} />
        </div>
        <div className="tt-figures-strip" aria-hidden="true">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div key={idx} className="tt-figure-box">
              <div className="tt-skeleton-line" style={{ width: '40%' }} />
              <div className="tt-skeleton-line" style={{ width: '70%', height: 24 }} />
            </div>
          ))}
        </div>
      </main>
    );
  }

  if (!project) {
    return (
      <main className="page-shell">
        <EmptyState
          title="Project not found"
          description="This project could not be found. Return to Explore to browse active projects."
          action={
            <Link to="/explore" className="tt-button tt-button--secondary">
              Back to Explore
            </Link>
          }
        />
      </main>
    );
  }

  const donationsDisabled =
    project.status === 'cancelled' || project.status === 'completed' || project.paused;

  const disabledReason =
    project.status === 'cancelled'
      ? 'This project is cancelled.'
      : project.paused
        ? 'Donations are paused while administrators review a report.'
        : project.status === 'completed'
          ? 'All milestones for this project are completed.'
          : undefined;

  return (
    <main className="page-shell tt-project-page tt-donor-experience stack-lg">
      <div>
        <Link to="/explore" className="tt-txlink tt-txlink--compact">
          ← All projects
        </Link>
      </div>

      {/* Full-width status banners per Spec 6.5 */}
      {project.status === 'cancelled' ? (
        <Alert variant="red" title="Project cancelled">
          This project is closed. Donors with remaining escrow balance can claim a pro-rata refund
          from My impact.
        </Alert>
      ) : null}

      {project.paused ? (
        <Alert variant="amber" title="Project paused">
          Donations and withdrawals are temporarily paused during an administrative review.
        </Alert>
      ) : null}

      {project.status === 'completed' ? (
        <Alert variant="green" title="Project completed">
          Every milestone has been approved, withdrawn, and documented with receipts.
        </Alert>
      ) : null}

      {/* Header */}
      <header className="stack-sm">
        <div className="row-wrap">
          <StatusBadge tone="blue">{project.category}</StatusBadge>
          {project.ngoVerified ? <StatusBadge tone="green">Verified NGO</StatusBadge> : null}
          <StatusBadge tone="neutral">
            {project.state} · {project.lga}
          </StatusBadge>
        </div>

        <h1 className="type-page-title">{project.title}</h1>
        <p className="type-small" style={{ color: 'var(--ink)' }}>
          {project.ngoName} · Transparency score {project.transparencyScore}/100 ·{' '}
          {project.status === 'completed' ? 'Completed' : formatDaysLeft(project.deadline)}
        </p>
        <p className="type-body">{project.description}</p>
      </header>

      {/* Main two-column layout */}
      <div className="tt-project-layout">
        <div className="tt-project-main">
          {/* Key figures */}
          <section className="tt-figures-strip" aria-label="Project funding summary">
            <div className="tt-figure-box">
              <span className="type-small">Raised of goal</span>
              <span className="tt-figure-box__value">
                {formatUsdc(project.raised)} / {formatUsdc(project.goal)}
              </span>
              <span className="type-small">{formatNairaEstimate(project.raised)}</span>
            </div>

            <div className="tt-figure-box">
              <span className="type-small">Withdrawn</span>
              <span className="tt-figure-box__value">{formatUsdc(project.withdrawn)}</span>
              <span className="type-small">{formatNairaEstimate(project.withdrawn)}</span>
            </div>

            <div className="tt-figure-box">
              <span className="type-small">Documented as spent</span>
              <span className="tt-figure-box__value">{formatUsdc(project.spent)}</span>
              <span className="type-small">{formatNairaEstimate(project.spent)}</span>
            </div>
          </section>

          <FollowTheNaira
            raised={project.raised}
            withdrawn={project.withdrawn}
            spent={project.spent}
            expenses={project.expenses}
          />

          <MilestoneTimeline
            milestones={project.milestones}
            canSponsor={!donationsDisabled}
            project={project}
          />

          <SpendingTable
            milestones={project.milestones}
            expenses={project.expenses}
            onReceiptClick={() => showToast('Receipt preview is sample data; no file is stored.')}
          />
        </div>

        {/* Sticky side card */}
        <aside className="tt-project-aside card stack-md" aria-label="Support this project">
          <h2 className="type-section-title">Give to this project</h2>
          <FundingProgressBar label={project.title} raised={project.raised} goal={project.goal} />
          <MilestoneProgressBar label={project.title} milestones={project.milestones} />

          <div className="stack-sm">
            <DonateDialog
              project={project}
              disabled={donationsDisabled}
              disabledReason={disabledReason}
            />
            <DonateDialog
              project={project}
              label="Sponsor one milestone"
              disabled={donationsDisabled}
              disabledReason={disabledReason}
            />
          </div>

          <p className="type-small">Unspent funds can be refunded if the project is cancelled.</p>

          <div style={{ borderTop: '1px solid var(--line)', paddingTop: 'var(--space-3)' }}>
            <ReportDialog projectId={project.id} projectTitle={project.title} />
          </div>
        </aside>
      </div>

      {/* Fixed mobile bottom Donate bar (< 820 px) */}
      <div className="tt-mobile-donate-bar">
        <div className="stack-xs">
          <strong>{formatUsdc(project.raised)}</strong>
          <span className="type-small">of {formatUsdc(project.goal)}</span>
        </div>
        <DonateDialog
          project={project}
          disabled={donationsDisabled}
          disabledReason={disabledReason}
        />
      </div>
    </main>
  );
}

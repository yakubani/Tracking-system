import { Link } from 'react-router-dom';

import { Button } from '../components/Button';
import { EmptyState } from '../components/EmptyState';
import { FundingProgressBar } from '../components/FundingProgressBar';
import { MilestoneProgressBar } from '../components/MilestoneProgressBar';
import { useDemoData } from '../hooks/useDemoData';
import { useToast } from '../hooks/useToast';
import { formatUsdc } from '../lib/format';
import { Badge, Kpi, Tabs, Tranche } from './shared';
import { useState } from 'react';

type Filter = 'all' | 'active' | 'closed';

export function DonorImpact() {
  const { projects, donations, updates, claimRefund } = useDemoData();
  const { showToast } = useToast();
  const [filter, setFilter] = useState<Filter>('all');
  const gifts = donations
    .map((donation) => ({
      ...donation,
      project: projects.find((project) => project.id === donation.projectId),
    }))
    .filter((donation) => donation.project);
  const total = gifts.reduce((sum, gift) => sum + gift.amount, 0);
  const uniqueProjects = new Set(gifts.map((gift) => gift.projectId)).size;
  const receipts = gifts.reduce((sum, gift) => sum + (gift.project?.expenses.length ?? 0), 0);
  const spentShare = gifts.length
    ? Math.round(
        (gifts.reduce((sum, gift) => {
          const project = gift.project;
          if (!project || project.withdrawn <= 0) return sum;
          return sum + (project.spent / project.withdrawn) * gift.amount;
        }, 0) /
          Math.max(total, 1)) *
          100,
      )
    : 0;
  const shown = gifts.filter((gift) => {
    if (filter === 'active') return gift.project?.status === 'open' && !gift.refunded;
    if (filter === 'closed') return gift.project?.status === 'cancelled' || gift.refunded;
    return true;
  });

  function downloadReceipts() {
    const rows = [['Project', 'Receipt item', 'Date', 'Amount (USDC)', 'Transaction hash']];
    for (const gift of gifts) {
      for (const expense of gift.project?.expenses ?? []) {
        rows.push([
          gift.project?.title ?? '',
          expense.item,
          expense.date,
          String(expense.amount),
          expense.txHash,
        ]);
      }
    }
    const csv = rows
      .map((row) => row.map((field) => `"${field.replaceAll('"', '""')}"`).join(','))
      .join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'trusttrail-demo-receipts.csv';
    link.click();
    URL.revokeObjectURL(url);
    showToast('Sample receipt export downloaded.');
  }

  function onClaimRefund(id: string) {
    try {
      const amount = claimRefund(id);
      showToast(`${formatUsdc(amount)} demo refund claimed.`);
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Refund could not be claimed.');
    }
  }

  return (
    <main className="page-shell tt-donor-experience tt-donor-impact stack-md">
      <h1 className="type-page-title">My impact</h1>
      <p className="type-body">
        Sample donation activity for this browser session. No payments are made.
      </p>
      <Link to="/explore" className="tt-button tt-button--secondary">
        Explore projects
      </Link>
      <div className="pg-kpis">
        <Kpi value={formatUsdc(total)} label="Given in total" />
        <Kpi value={String(uniqueProjects)} label="Projects you support" />
        <Kpi value={`${spentShare}%`} label="Of gifts shown as documented spending" />
        <Kpi value={String(receipts)} label="Receipts available" />
      </div>
      <Tabs<Filter>
        value={filter}
        onChange={setFilter}
        tabs={[
          { id: 'all', label: 'All', count: gifts.length },
          { id: 'active', label: 'Active' },
          { id: 'closed', label: 'Closed / refunds' },
        ]}
      />
      <div className="pg-two">
        <section className="stack-md" aria-label="Where your money is">
          <h2>Where your money is</h2>
          {shown.length === 0 ? (
            <EmptyState
              title="Nothing here"
              description="Try another view or support a project from Explore."
            />
          ) : (
            shown.map((gift) => {
              const project = gift.project;
              if (!project) return null;
              const refund =
                project.status === 'cancelled' && !gift.refunded && project.raised > 0
                  ? Math.floor(
                      (gift.amount * Math.max(0, project.raised - project.withdrawn)) /
                        project.raised,
                    )
                  : 0;
              return (
                <article key={gift.id} className="card stack-md">
                  <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
                    <strong>{project.title}</strong>
                    <span>{formatUsdc(gift.amount)}</span>
                  </div>
                  {gift.sponsoredMilestone !== undefined && (
                    <span className="type-body">
                      You sponsored:{' '}
                      {project.milestones[gift.sponsoredMilestone]?.title ?? 'A milestone'}
                    </span>
                  )}
                  {gift.anonymous && (
                    <span className="type-small">Your gift is hidden in the public list.</span>
                  )}
                  <Tranche
                    budget={project.goal}
                    withdrawn={project.withdrawn}
                    spent={project.spent}
                  />
                  <FundingProgressBar
                    label={project.title}
                    raised={project.raised}
                    goal={project.goal}
                  />
                  <MilestoneProgressBar label={project.title} milestones={project.milestones} />
                  <div className="row-wrap">
                    {gift.refunded ? (
                      <Badge tone="ok">Refund claimed</Badge>
                    ) : gift.reported ? (
                      <Badge tone="bad">Reported by you · under review</Badge>
                    ) : project.status === 'cancelled' ? (
                      <Badge tone="wait">Refund available: {formatUsdc(refund)}</Badge>
                    ) : project.milestones.some((milestone) => milestone.status === 'Submitted') ? (
                      <Badge tone="wait">Evidence under review</Badge>
                    ) : (
                      <Badge tone="ok">Project activity updated</Badge>
                    )}
                    <Link to={`/projects/${project.id}`}>Open project</Link>
                    {refund > 0 && (
                      <Button variant="primary" onClick={() => onClaimRefund(gift.id)}>
                        Claim refund
                      </Button>
                    )}
                  </div>
                </article>
              );
            })
          )}
        </section>
        <section className="card stack-md" aria-label="Since your last visit">
          <h2>Since your last visit</h2>
          {updates.length === 0 ? (
            <p className="type-body">Nothing new. Your project updates will appear here.</p>
          ) : (
            <ul>
              {updates.map((update, index) => (
                <li key={`${update}-${index}`}>{update}</li>
              ))}
            </ul>
          )}
          <Button
            variant="secondary"
            onClick={downloadReceipts}
            disabled={receipts === 0}
            disabledReason="Receipts appear after an NGO records project expenses."
          >
            Download receipts
          </Button>
        </section>
      </div>
    </main>
  );
}

import { useState, type ChangeEvent } from 'react';
import { useParams } from 'react-router-dom';

import { Button } from '../components/Button';
import { ErrorBanner } from '../components/EmptyState';
import { useDemoData } from '../hooks/useDemoData';
import { hashEvidenceFiles } from '../lib/evidence';
import { formatNairaEstimate, formatUsdc } from '../lib/format';
import { useRole } from '../hooks/useRole';
import { useToast } from '../hooks/useToast';
import type { MilestoneStatus } from '../lib/seedData';
import { Badge, Field, Tabs, Tranche } from './shared';

type Tab = 'milestones' | 'spending' | 'settings';

function getBlockReason(
  status: MilestoneStatus,
  index: number,
  previous:
    { status: MilestoneStatus; title: string; withdrawn: number; spent: number } | undefined,
  available: number,
): string | null {
  if (status !== 'Approved') return 'This milestone is not approved yet.';
  if (previous && previous.status !== 'Withdrawn')
    return `Finish and withdraw ${previous.title} first.`;
  if (previous && previous.spent < previous.withdrawn) {
    return `Record spending for milestone ${index} first. ${formatNairaEstimate(previous.withdrawn - previous.spent, { includeAbout: false })} is still undocumented.`;
  }
  if (available <= 0) return 'No funds are available for this milestone yet.';
  return null;
}

function isAllowedEvidence(file: File): boolean {
  return (
    file.size <= 8 * 1024 * 1024 &&
    (['application/pdf', 'image/jpeg', 'image/png'].includes(file.type) ||
      /\.(pdf|jpe?g|png)$/i.test(file.name))
  );
}

export function NgoProjectManage() {
  const { id } = useParams();
  const { projects, submitEvidence, withdraw, recordExpense, cancelProject } = useDemoData();
  const { userId } = useRole();
  const { showToast } = useToast();
  const project = projects.find((item) => item.id === id && item.ngoId === userId);
  const [tab, setTab] = useState<Tab>('milestones');
  const [evidence, setEvidence] = useState<Record<number, File[]>>({});
  const [evidenceBusy, setEvidenceBusy] = useState<number | null>(null);
  const [expenseForm, setExpenseForm] = useState({
    milestone: 0,
    item: '',
    amount: 0,
    receiptName: '',
  });
  const [typed, setTyped] = useState('');
  const [error, setError] = useState('');

  if (!project) {
    return (
      <main className="page-shell">
        <ErrorBanner
          title="Project not found"
          message="Return to the NGO desk and open a project from your list."
        />
      </main>
    );
  }
  const projectId = project.id;

  const withdrawnMilestones = project.milestones.filter(
    (milestone) => milestone.withdrawn > milestone.spent,
  );
  const selectedExpenseMilestone = project.milestones.find(
    (milestone) => milestone.index === expenseForm.milestone,
  );
  const expenseLimit = selectedExpenseMilestone
    ? selectedExpenseMilestone.withdrawn - selectedExpenseMilestone.spent
    : 0;
  const expenses = project.expenses;

  function chooseEvidence(index: number, event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    if (files.some((file) => !isAllowedEvidence(file))) {
      setError('Evidence files must be PDF, JPEG, or PNG and no larger than 8 MB each.');
      setEvidence((current) => ({ ...current, [index]: [] }));
      return;
    }
    setError('');
    setEvidence((current) => ({ ...current, [index]: files }));
  }

  async function sendEvidence(index: number) {
    const files = evidence[index] ?? [];
    if (files.length === 0) {
      setError('Choose at least one evidence file before submitting.');
      return;
    }
    setEvidenceBusy(index);
    try {
      const evidenceHash = await hashEvidenceFiles(files);
      submitEvidence(
        projectId,
        index,
        evidenceHash,
        files.map((file) => file.name),
      );
      setEvidence((current) => ({ ...current, [index]: [] }));
      setError('');
      showToast('Evidence submitted for sample review.');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Evidence could not be processed.');
    } finally {
      setEvidenceBusy(null);
    }
  }

  function saveExpense() {
    if (!expenseForm.receiptName) {
      setError('Choose a receipt before saving this expense.');
      return;
    }
    try {
      recordExpense(projectId, expenseForm.milestone, expenseForm.item, expenseForm.amount);
      setExpenseForm((current) => ({ ...current, item: '', amount: 0, receiptName: '' }));
      setError('');
      showToast('Expense added to the sample project.');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Expense could not be recorded.');
    }
  }

  function onWithdraw(index: number) {
    try {
      withdraw(projectId, index);
      showToast('Sample withdrawal recorded.');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Withdrawal could not be completed.');
    }
  }

  return (
    <main className="page-shell stack-md">
      <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
        <h1 className="type-page-title">{project.title}</h1>
        <Badge
          tone={
            project.status === 'cancelled' ? 'bad' : project.status === 'completed' ? 'ok' : 'info'
          }
        >
          {project.paused ? 'Paused' : project.status}
        </Badge>
      </div>
      <p className="type-body">
        Project actions below update local sample data only; no files are uploaded to a service.
      </p>
      <Tabs<Tab>
        value={tab}
        onChange={setTab}
        tabs={[
          { id: 'milestones', label: 'Milestones' },
          { id: 'spending', label: 'Spending', count: expenses.length },
          { id: 'settings', label: 'Settings' },
        ]}
      />
      {error && (
        <p className="pg-error" role="alert">
          {error}
        </p>
      )}

      {tab === 'milestones' &&
        project.milestones.map((milestone, index) => {
          const previous = project.milestones[index - 1];
          const evidenceBlockReason =
            project.status !== 'open' || project.paused
              ? 'Evidence cannot be submitted while this project is closed or paused.'
              : previous && previous.status !== 'Withdrawn'
                ? `Finish and withdraw ${previous.title} first.`
                : previous && previous.spent < previous.withdrawn
                  ? `Record spending for milestone ${index} first. ${formatNairaEstimate(previous.withdrawn - previous.spent, { includeAbout: false })} is still undocumented.`
                  : undefined;
          const reason = getBlockReason(
            milestone.status,
            index,
            previous,
            project.raised - project.withdrawn,
          );
          const checks = [
            {
              ok: milestone.status === 'Approved' || milestone.status === 'Withdrawn',
              text: `Evidence approved by ${milestone.approvalThreshold} reviewers`,
            },
            {
              ok: !previous || previous.status === 'Withdrawn',
              text: 'Previous milestone fully withdrawn',
            },
            {
              ok: !previous || previous.spent >= previous.withdrawn,
              text:
                previous && previous.spent < previous.withdrawn
                  ? `Spending for ${previous.title} documented (${formatUsdc(previous.withdrawn - previous.spent)} missing)`
                  : 'Spending for the previous milestone documented',
            },
          ];
          return (
            <article key={milestone.index} className="card stack-md">
              <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
                <h2>
                  {index + 1}. {milestone.title} · {formatUsdc(milestone.amount)}
                </h2>
                <Badge
                  tone={
                    milestone.status === 'Withdrawn'
                      ? 'ok'
                      : milestone.status === 'Rejected'
                        ? 'bad'
                        : milestone.status === 'Approved'
                          ? 'info'
                          : 'wait'
                  }
                >
                  {milestone.status}
                </Badge>
              </div>
              <p className="type-body">{milestone.description}</p>
              <Tranche
                budget={milestone.amount}
                withdrawn={milestone.withdrawn}
                spent={milestone.spent}
              />
              {(milestone.status === 'Pending' || milestone.status === 'Rejected') && (
                <div className="stack-sm">
                  <Field label={`Evidence files (PDF, JPEG, PNG; max 8 MB each)`}>
                    <input
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                      multiple
                      onChange={(event) => chooseEvidence(index, event)}
                    />
                  </Field>
                  {(evidence[index]?.length ?? 0) > 0 && (
                    <p className="type-small" aria-live="polite">
                      Selected: {evidence[index].map((file) => file.name).join(', ')}
                    </p>
                  )}
                  <Button
                    variant="secondary"
                    disabled={
                      evidenceBusy === index ||
                      !evidence[index]?.length ||
                      Boolean(evidenceBlockReason)
                    }
                    disabledReason={
                      evidenceBusy === index
                        ? 'Evidence is being checked.'
                        : (evidenceBlockReason ?? 'Choose at least one valid evidence file.')
                    }
                    onClick={() => void sendEvidence(index)}
                  >
                    {evidenceBusy === index ? 'Checking files…' : 'Submit evidence'}
                  </Button>
                </div>
              )}
              {milestone.status === 'Submitted' && (
                <div className="stack-sm">
                  <p className="type-body">
                    Reviewers: {milestone.approvals} of {milestone.approvalThreshold}. Submitting
                    new evidence resets this count.
                  </p>
                  <p className="type-small">
                    Evidence: {milestone.evidenceFiles?.join(', ') ?? 'Sample submission'}
                  </p>
                </div>
              )}
              {milestone.status === 'Approved' && (
                <>
                  <ul aria-label="Withdrawal checklist">
                    {checks.map((check) => (
                      <li key={check.text} className="pg-check">
                        <span aria-hidden="true">{check.ok ? '✓' : '○'}</span>
                        <span>
                          {check.ok ? 'Done: ' : 'Missing: '}
                          {check.text}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <div className="stack-sm">
                    <Button
                      variant="primary"
                      disabled={Boolean(reason)}
                      disabledReason={reason ?? undefined}
                      onClick={() => onWithdraw(index)}
                    >
                      Withdraw funds ·{' '}
                      {formatUsdc(
                        Math.min(
                          milestone.amount - milestone.withdrawn,
                          project.raised - project.withdrawn,
                        ),
                      )}
                    </Button>
                    {reason && (
                      <p className="pg-error" role="status">
                        {reason}
                      </p>
                    )}
                  </div>
                </>
              )}
              {milestone.status === 'Withdrawn' && (
                <p className="type-body">
                  Withdrawn {formatUsdc(milestone.withdrawn)}. Documented{' '}
                  {formatUsdc(milestone.spent)}. Still to document{' '}
                  {formatUsdc(Math.max(0, milestone.withdrawn - milestone.spent))}.
                </p>
              )}
              {milestone.status === 'Rejected' && (
                <p className="pg-error">{milestone.detailLine}</p>
              )}
            </article>
          );
        })}

      {tab === 'spending' && (
        <section className="card stack-md">
          <h2>Expense book</h2>
          {withdrawnMilestones.length === 0 ? (
            <p className="type-body">
              There are no unspent withdrawals. Record expenses after funds are withdrawn.
            </p>
          ) : (
            <>
              <Field label="Milestone">
                <select
                  value={expenseForm.milestone}
                  onChange={(event) =>
                    setExpenseForm({ ...expenseForm, milestone: Number(event.target.value) })
                  }
                >
                  {withdrawnMilestones.map((milestone) => (
                    <option key={milestone.index} value={milestone.index}>
                      {milestone.title}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="What did you buy?">
                <input
                  value={expenseForm.item}
                  onChange={(event) => setExpenseForm({ ...expenseForm, item: event.target.value })}
                />
              </Field>
              <Field label={`Amount (up to ${formatUsdc(expenseLimit)})`}>
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  max={expenseLimit}
                  value={expenseForm.amount || ''}
                  onChange={(event) =>
                    setExpenseForm({ ...expenseForm, amount: Number(event.target.value) })
                  }
                />
              </Field>
              <Field label="Receipt photo or PDF (max 8 MB)">
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file && !isAllowedEvidence(file)) {
                      setError('Receipts must be PDF, JPEG, or PNG and no larger than 8 MB.');
                      setExpenseForm({ ...expenseForm, receiptName: '' });
                      return;
                    }
                    setError('');
                    setExpenseForm({ ...expenseForm, receiptName: file?.name ?? '' });
                  }}
                />
              </Field>
              <p className="type-small" aria-live="polite">
                {formatUsdc(selectedExpenseMilestone?.spent ?? 0)} of{' '}
                {formatUsdc(selectedExpenseMilestone?.withdrawn ?? 0)} documented for this
                milestone.
                {expenseForm.receiptName ? ` Receipt: ${expenseForm.receiptName}` : ''}
              </p>
              <Button
                variant="primary"
                disabled={
                  !expenseForm.item.trim() ||
                  expenseForm.amount <= 0 ||
                  expenseForm.amount > expenseLimit ||
                  !expenseForm.receiptName
                }
                disabledReason="Enter an item and valid amount, then choose a receipt."
                onClick={saveExpense}
              >
                Save expense
              </Button>
            </>
          )}
          {expenses.length > 0 && (
            <div className="tt-table-wrap">
              <table className="tt-table">
                <thead>
                  <tr>
                    <th>Item</th>
                    <th>Milestone</th>
                    <th>Amount</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {expenses.map((expense) => (
                    <tr key={expense.id}>
                      <td>{expense.item}</td>
                      <td>{project.milestones[expense.milestoneIndex]?.title}</td>
                      <td>{formatUsdc(expense.amount)}</td>
                      <td>{new Date(expense.date).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {tab === 'settings' && (
        <section className="card stack-md" style={{ borderColor: 'var(--red)' }}>
          <h2>Danger zone</h2>
          <p className="type-body">
            Cancelling stops donations and withdrawals. Donors can claim a proportional refund for
            unwithdrawn sample funds. This cannot be undone.
          </p>
          {project.status === 'open' ? (
            <>
              <Field label={`Type “${project.title}” to confirm`}>
                <input value={typed} onChange={(event) => setTyped(event.target.value)} />
              </Field>
              <Button
                variant="danger"
                disabled={typed !== project.title}
                disabledReason="Enter the exact project title to confirm cancellation."
                onClick={() => {
                  cancelProject(project.id);
                  showToast('Project cancelled in the local demo.');
                }}
              >
                Cancel project
              </Button>
            </>
          ) : (
            <Badge tone={project.status === 'cancelled' ? 'bad' : 'ok'}>{project.status}</Badge>
          )}
        </section>
      )}
    </main>
  );
}

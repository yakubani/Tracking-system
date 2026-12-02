import { useState, type ChangeEvent } from 'react';
import { Link } from 'react-router-dom';

import { Button } from '../components/Button';
import { EmptyState } from '../components/EmptyState';
import { useDemoData } from '../hooks/useDemoData';
import { useRole } from '../hooks/useRole';
import { formatNairaEstimate, formatUsdc } from '../lib/format';
import type { ProjectSummary } from '../lib/seedData';
import { Badge, Kpi, type Tone } from './shared';

interface Task {
  key: string;
  tone: Tone;
  label: string;
  title: string;
  text: string;
  to: string;
  action?: string;
  disabled?: boolean;
}

function getBlockReason(project: ProjectSummary, index: number): string | null {
  const milestone = project.milestones[index];
  if (milestone.status !== 'Approved') return 'This milestone is not approved yet.';
  const previous = project.milestones[index - 1];
  if (previous && previous.status !== 'Withdrawn')
    return `Finish and withdraw ${previous.title} first.`;
  if (previous && previous.spent < previous.withdrawn) {
    const gap = previous.withdrawn - previous.spent;
    return `Record spending for milestone ${index} first. ${formatNairaEstimate(gap, { includeAbout: false })} is still undocumented.`;
  }
  if (project.raised <= project.withdrawn) return 'No funds are available yet.';
  return null;
}

function tasksFor(project: ProjectSummary): Task[] {
  const tasks: Task[] = [];
  project.milestones.forEach((milestone, index) => {
    const to = `/ngo/projects/${project.id}`;
    const title = `${project.title}: ${milestone.title}`;
    const previous = project.milestones[index - 1];
    if (
      (milestone.status === 'Pending' || milestone.status === 'Rejected') &&
      (!previous || (previous.status === 'Withdrawn' && previous.spent >= previous.withdrawn))
    ) {
      tasks.push({
        key: `${project.id}-${index}-evidence`,
        tone: milestone.status === 'Rejected' ? 'bad' : 'wait',
        label: milestone.status === 'Rejected' ? 'Evidence rejected' : 'Evidence due',
        title,
        text:
          milestone.status === 'Rejected'
            ? milestone.detailLine
            : 'Upload evidence to request reviewer approval.',
        to,
        action: milestone.status === 'Rejected' ? 'Submit new evidence' : 'Upload evidence',
      });
    }
    if (milestone.status === 'Submitted') {
      tasks.push({
        key: `${project.id}-${index}-review`,
        tone: 'info',
        label: 'Under review',
        title,
        text: `${milestone.approvals} of ${milestone.approvalThreshold} reviewers have approved the evidence.`,
        to,
      });
    }
    if (milestone.status === 'Approved') {
      const reason = getBlockReason(project, index);
      tasks.push({
        key: `${project.id}-${index}-withdraw`,
        tone: reason ? 'bad' : 'ok',
        label: reason ? 'Withdrawal blocked' : 'Ready to withdraw',
        title,
        text:
          reason ??
          `Withdraw up to ${formatUsdc(Math.min(milestone.amount - milestone.withdrawn, project.raised - project.withdrawn))}.`,
        to,
        action: 'Withdraw funds',
        disabled: Boolean(reason),
      });
    }
    if (milestone.status === 'Withdrawn' && milestone.spent < milestone.withdrawn) {
      tasks.push({
        key: `${project.id}-${index}-expense`,
        tone: 'info',
        label: 'Record expenses',
        title,
        text: `${formatUsdc(milestone.withdrawn)} withdrawn; ${formatUsdc(milestone.spent)} documented.`,
        to,
        action: 'Add expense',
      });
    }
  });
  return tasks;
}

export function NgoDesk() {
  const { projects: allProjects, ngos, uploadNgoDocuments } = useDemoData();
  const { userId } = useRole();
  const [documents, setDocuments] = useState<string[]>([]);
  const [error, setError] = useState('');
  const ngo = ngos.find((item) => item.id === userId);

  function chooseDocuments(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    if (
      files.length < 3 ||
      files.some(
        (file) =>
          file.size > 8 * 1024 * 1024 ||
          !(
            ['application/pdf', 'image/png', 'image/jpeg'].includes(file.type) ||
            /\.(pdf|png|jpe?g)$/i.test(file.name)
          ),
      )
    ) {
      setError(
        'Select at least three PDF, JPEG, or PNG files (CAC certificate, trustee ID, and address proof), no larger than 8 MB each.',
      );
      setDocuments([]);
      return;
    }
    setError('');
    setDocuments(files.map((file) => file.name));
  }

  if (!ngo) {
    return (
      <main className="page-shell">
        <EmptyState
          title="NGO account not found"
          description="An administrator must create an NGO login before you can open this dashboard."
        />
      </main>
    );
  }

  if (ngo.status !== 'approved') {
    const isPending = ngo.status === 'pending';
    return (
      <main className="page-shell stack-md">
        <h1 className="type-page-title">NGO registration</h1>
        <section className="card stack-md">
          <h2>{ngo.name}</h2>
          <p className="type-body">
            {ngo.contactName} · {ngo.email} · {ngo.phone}
          </p>
          <p className="type-body">
            {ngo.cac} · {ngo.lga} LGA, {ngo.state} · {ngo.address}
          </p>
          <Badge tone={isPending ? 'wait' : ngo.status === 'rejected' ? 'bad' : 'info'}>
            {isPending
              ? 'Documents under admin review'
              : ngo.status === 'rejected'
                ? 'Documents need correction'
                : 'Documents required'}
          </Badge>
          {ngo.rejectionReason && <p className="pg-error">{ngo.rejectionReason}</p>}
          {ngo.documents.length > 0 && (
            <div className="stack-sm">
              <h3>Submitted files</h3>
              <ul>
                {ngo.documents.map((document) => (
                  <li key={document}>{document}</li>
                ))}
              </ul>
            </div>
          )}
          {!isPending && (
            <div className="stack-sm">
              <p className="type-body">
                Provide the NGO registration files. An administrator must review and approve them
                before you can create projects or milestones.
              </p>
              <label className="pg-field">
                <span>
                  CAC certificate, trustee ID, and address proof (PDF, JPEG, or PNG; max 8 MB
                  each)
                </span>
                <input
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg"
                  multiple
                  onChange={chooseDocuments}
                />
              </label>
              {documents.length > 0 && (
                <p className="type-small" aria-live="polite">
                  Selected: {documents.join(', ')}
                </p>
              )}
              {error && (
                <p className="pg-error" role="alert">
                  {error}
                </p>
              )}
              <Button
                variant="primary"
                disabled={documents.length < 3}
                disabledReason="Choose all three required documents before submitting."
                onClick={() => {
                  try {
                    uploadNgoDocuments(ngo.id, documents);
                    setDocuments([]);
                    setError('');
                  } catch (reason) {
                    setError(
                      reason instanceof Error ? reason.message : 'Documents could not be submitted.',
                    );
                  }
                }}
              >
                Submit documents for verification
              </Button>
            </div>
          )}
        </section>
      </main>
    );
  }

  const projects = allProjects.filter((project) => project.ngoId === ngo.id);
  const tasks = projects.flatMap(tasksFor);
  const withdrawn = projects.reduce((sum, project) => sum + project.withdrawn, 0);
  const spent = projects.reduce((sum, project) => sum + project.spent, 0);
  const readyToWithdraw = projects.reduce(
    (sum, project) =>
      sum +
      project.milestones.reduce((subtotal, milestone, index) => {
        if (milestone.status !== 'Approved' || getBlockReason(project, index)) return subtotal;
        return (
          subtotal +
          Math.min(milestone.amount - milestone.withdrawn, project.raised - project.withdrawn)
        );
      }, 0),
    0,
  );

  return (
    <main className="page-shell stack-md">
      <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
        <div className="stack-sm">
          <h1 className="type-page-title">NGO dashboard</h1>
          <p className="type-body">{ngo.name} · Verified NGO</p>
        </div>
        <Link to="/ngo/projects/new" className="tt-button tt-button--primary">
          Create project and milestones
        </Link>
      </div>
      <p className="type-body">
        Manage sample project evidence, withdrawals, and expenses. Actions stay in this browser
        session.
      </p>

      <section className="stack-md" aria-label="Today">
        <h2>Today</h2>
        {tasks.length === 0 ? (
          <EmptyState
            title="Nothing needs you today"
            description="New tasks appear when sample project milestones change."
          />
        ) : (
          <div
            className="pg-grid"
            style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))' }}
          >
            {tasks.map((task) => (
              <article key={task.key} className="card stack-md">
                <Badge tone={task.tone}>{task.label}</Badge>
                <h3>{task.title}</h3>
                <p className="type-body">{task.text}</p>
                {task.action && task.disabled ? (
                  <Button variant="secondary" disabled disabledReason={task.text}>
                    {task.action}
                  </Button>
                ) : task.action ? (
                  <Link to={task.to} className="tt-button tt-button--primary">
                    {task.action}
                  </Link>
                ) : null}
              </article>
            ))}
          </div>
        )}
      </section>

      <div className="pg-kpis">
        <Kpi
          value="86"
          label="Transparency score · based on timely milestones and documented spending."
        />
        <Kpi
          value={formatUsdc(readyToWithdraw)}
          label="Available to withdraw after approval checks"
        />
        <Kpi value={formatUsdc(withdrawn)} label="Withdrawn so far" />
        <Kpi value={formatUsdc(spent)} label="Documented as spent" />
      </div>

      <section className="card stack-md" aria-labelledby="ngo-projects-title">
        <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
          <h2 id="ngo-projects-title">My projects</h2>
          <Link to="/ngo/projects/new" className="tt-button tt-button--secondary">
            Create project and milestones
          </Link>
        </div>
        {projects.length === 0 ? (
          <EmptyState
            title="No projects yet"
            description="Create your first project and assign its budget across milestones."
          />
        ) : (
        <div className="tt-table-wrap">
          <table className="tt-table">
            <thead>
              <tr>
                <th>Project</th>
                <th>Raised</th>
                <th>Status</th>
                <th>Manage</th>
              </tr>
            </thead>
            <tbody>
              {projects.map((project) => (
                <tr key={project.id}>
                  <td>{project.title}</td>
                  <td>
                    {formatUsdc(project.raised)} of {formatUsdc(project.goal)}
                  </td>
                  <td>
                    <Badge
                      tone={
                        project.status === 'completed'
                          ? 'ok'
                          : project.status === 'cancelled'
                            ? 'bad'
                            : 'info'
                      }
                    >
                      {project.paused ? 'Paused' : project.status}
                    </Badge>
                  </td>
                  <td>
                    <Link to={`/ngo/projects/${project.id}`}>Manage</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        )}
      </section>
    </main>
  );
}

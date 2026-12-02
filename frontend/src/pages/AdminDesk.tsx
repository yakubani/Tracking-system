import { useMemo, useState, type ChangeEvent, type FormEvent } from 'react';

import { Button } from '../components/Button';
import { LgaSelect } from '../components/LgaSelect';
import { useDemoData, type NewDemoNgo } from '../hooks/useDemoData';
import { createSampleEvidenceFile, hashEvidenceFiles, SAMPLE_EVIDENCE_HASH } from '../lib/evidence';
import { formatUsdc } from '../lib/format';
import { NIGERIAN_STATES } from '../lib/nigeriaStates';
import { Badge, Field, Kpi, Tabs } from './shared';

type Tab = 'applications' | 'accounts' | 'ngos' | 'evidence' | 'reports' | 'audit';
type ReviewerId = 'reviewer-1' | 'reviewer-2';
const EMPTY_NGO: NewDemoNgo = {
  name: '',
  contactName: '',
  email: '',
  phone: '',
  cac: '',
  state: '',
  lga: '',
  address: '',
};
const NGO_CHECKS = [
  'CAC number matches the certificate',
  'Name matches the certificate',
  'Address document is valid',
];

function downloadTextFile(name: string, contents: string, type: string) {
  const url = URL.createObjectURL(new Blob([contents], { type }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}

export function AdminDesk() {
  const {
    projects,
    ngos,
    ngoApplications,
    reports,
    auditLog,
    reviewMilestone,
    reviewNgo,
    createNgoAccount,
    approveNgoApplication,
    rejectNgoApplication,
    resolveReport,
    pauseProject,
  } = useDemoData();
  const [tab, setTab] = useState<Tab>('applications');
  const [ngoForm, setNgoForm] = useState(EMPTY_NGO);
  const [issuedCredential, setIssuedCredential] = useState<{
    email: string;
    password: string;
  } | null>(null);
  const [checks, setChecks] = useState<Record<string, boolean[]>>({});
  const [rejectionReasons, setRejectionReasons] = useState<Record<string, string>>({});
  const [applicationReasons, setApplicationReasons] = useState<Record<string, string>>({});
  const [evidenceChecks, setEvidenceChecks] = useState<
    Record<string, { work: boolean; amounts: boolean; note: string }>
  >({});
  const [reviewedBy, setReviewedBy] = useState<Record<string, ReviewerId[]>>({
    [`1:1:${SAMPLE_EVIDENCE_HASH}`]: ['reviewer-1'],
  });
  const [reviewer, setReviewer] = useState<ReviewerId>('reviewer-2');
  const [hashMatches, setHashMatches] = useState<Record<string, boolean>>({
    [`1:1:${SAMPLE_EVIDENCE_HASH}`]: true,
  });
  const [hashBusy, setHashBusy] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const reviewQueue = useMemo(
    () =>
      projects.flatMap((project) =>
        project.milestones
          .filter((milestone) => milestone.status === 'Submitted')
          .map((milestone) => ({
            project,
            milestone,
            key: `${project.id}:${milestone.index}:${milestone.evidenceHash ?? 'unhashed'}`,
          })),
      ),
    [projects],
  );
  const openReports = reports.filter((report) => report.status === 'open');
  const pendingNgos = ngos.filter((ngo) => ngo.status === 'pending');
  const invitedNgos = ngos.filter((ngo) => ngo.status === 'invited');
  const pendingApplications = ngoApplications.filter(
    (application) => application.status === 'pending',
  );

  function toggleNgoCheck(id: string, index: number, length: number) {
    setChecks((current) => {
      const currentChecks = [...(current[id] ?? Array.from({ length }, () => false))];
      currentChecks[index] = !currentChecks[index];
      return { ...current, [id]: currentChecks };
    });
  }

  function setEvidenceCheck(
    key: string,
    field: 'work' | 'amounts' | 'note',
    value: boolean | string,
  ) {
    setEvidenceChecks((current) => {
      const previous = current[key] ?? { work: false, amounts: false, note: '' };
      return { ...current, [key]: { ...previous, [field]: value } };
    });
  }

  async function checkEvidenceHash(
    key: string,
    onChainHash: string | undefined,
    event: ChangeEvent<HTMLInputElement>,
  ) {
    const files = Array.from(event.target.files ?? []);
    if (!files.length || !onChainHash) {
      setHashMatches((current) => ({ ...current, [key]: false }));
      return;
    }
    if (
      files.some(
        (file) =>
          file.size > 8 * 1024 * 1024 ||
          !(
            ['application/pdf', 'image/jpeg', 'image/png', 'text/plain'].includes(file.type) ||
            /\.(pdf|jpe?g|png|txt)$/i.test(file.name)
          ),
      )
    ) {
      setHashMatches((current) => ({ ...current, [key]: false }));
      setError(
        'Evidence files must be PDF, JPEG, PNG, or the sample TXT file and no larger than 8 MB each.',
      );
      return;
    }
    setHashBusy(key);
    try {
      const hash = await hashEvidenceFiles(files);
      setHashMatches((current) => ({
        ...current,
        [key]: hash.toLowerCase() === onChainHash.toLowerCase(),
      }));
      setError('');
    } catch (reason) {
      setHashMatches((current) => ({ ...current, [key]: false }));
      setError(reason instanceof Error ? reason.message : 'Evidence hash could not be calculated.');
    } finally {
      setHashBusy('');
    }
  }

  function decideNgo(id: string, decision: 'approved' | 'rejected') {
    const reason = rejectionReasons[id] ?? '';
    try {
      reviewNgo(id, decision, reason);
      setMessage(
        decision === 'approved'
          ? 'NGO approved in the local demo.'
          : 'NGO rejected with reviewer reason.',
      );
      setError('');
    } catch (reasonError) {
      setError(
        reasonError instanceof Error ? reasonError.message : 'NGO decision could not be saved.',
      );
    }
  }

  function provisionNgo(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      const account = createNgoAccount(ngoForm);
      setIssuedCredential({
        email: ngoForm.email.trim().toLowerCase(),
        password: account.temporaryPassword,
      });
      setNgoForm(EMPTY_NGO);
      setMessage('NGO login created. Share the one-time password securely with its contact.');
      setError('');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'NGO account could not be created.');
    }
  }

  function approveApplication(id: string) {
    try {
      const account = approveNgoApplication(id);
      const application = ngoApplications.find((item) => item.id === id);
      if (!application) throw new Error('NGO application could not be found.');
      setIssuedCredential({
        email: application.email,
        password: account.temporaryPassword,
      });
      setMessage('Application approved and NGO login created. Share the one-time password securely.');
      setError('');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Application approval failed.');
    }
  }

  function decideApplication(id: string, decision: 'approved' | 'rejected') {
    if (decision === 'approved') {
      approveApplication(id);
      return;
    }
    try {
      rejectNgoApplication(id, applicationReasons[id] ?? '');
      setMessage('NGO application rejected with a reviewer reason.');
      setError('');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Application rejection failed.');
    }
  }

  function decideEvidence(
    projectId: string,
    milestoneIndex: number,
    key: string,
    approve: boolean,
  ) {
    const review = evidenceChecks[key] ?? { work: false, amounts: false, note: '' };
    const voters = reviewedBy[key] ?? [];
    if (approve && voters.includes(reviewer)) {
      setError('This reviewer has already reviewed this evidence.');
      return;
    }
    try {
      reviewMilestone(projectId, milestoneIndex, approve, review.note);
      if (approve) setReviewedBy((current) => ({ ...current, [key]: [...voters, reviewer] }));
      setMessage(
        approve
          ? 'Sample milestone review saved.'
          : 'Evidence rejected. The NGO can see your note.',
      );
      setError('');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Milestone review could not be saved.');
    }
  }

  function exportAudit() {
    const lines = [
      ['Time', 'Action', 'Transaction hash'].join(','),
      ...auditLog.map((entry) =>
        [entry.when, entry.action, entry.txHash]
          .map((value) => `"${value.replaceAll('"', '""')}"`)
          .join(','),
      ),
    ];
    downloadTextFile('trusttrail-demo-audit.csv', lines.join('\r\n'), 'text/csv;charset=utf-8');
    setMessage('Sample audit report downloaded.');
  }

  function downloadSampleEvidence() {
    const file = createSampleEvidenceFile();
    downloadTextFile(
      file.name,
      'TrustTrail classroom walls milestone evidence demo file v1',
      'text/plain',
    );
  }

  return (
    <main className="page-shell stack-md">
      <h1 className="type-page-title">Admin desk</h1>
      <p className="type-body">
        Reviewer actions are simulated locally. No contract calls or backend requests are made.
      </p>
      <div className="pg-kpis">
        <Kpi value={String(pendingApplications.length)} label="NGO applications to review" />
        <Kpi value={String(pendingNgos.length)} label="NGOs waiting for verification" />
        <Kpi value={String(reviewQueue.length)} label="Milestones to review" />
        <Kpi value={String(openReports.length)} label="Open reports" />
      </div>
      <Tabs<Tab>
        value={tab}
        onChange={setTab}
        tabs={[
          { id: 'applications', label: 'Applications', count: pendingApplications.length },
          { id: 'accounts', label: 'NGO accounts', count: invitedNgos.length },
          { id: 'ngos', label: 'Verification', count: pendingNgos.length },
          { id: 'evidence', label: 'Milestones', count: reviewQueue.length },
          { id: 'reports', label: 'Reports', count: openReports.length },
          { id: 'audit', label: 'Audit log' },
        ]}
      />
      {message && (
        <p role="status" className="type-body">
          {message}
        </p>
      )}
      {error && (
        <p role="alert" className="pg-error">
          {error}
        </p>
      )}

      {issuedCredential && (
        <div className="pg-note stack-sm" role="status">
          <strong>Share this one-time password securely. It will not be shown again.</strong>
          <span>Email: {issuedCredential.email}</span>
          <code>{issuedCredential.password}</code>
          <Button variant="secondary" size="sm" onClick={() => setIssuedCredential(null)}>
            Hide password
          </Button>
        </div>
      )}

      {tab === 'applications' &&
        (pendingApplications.length === 0 ? (
          <section className="card">
            <p className="type-body">No NGO applications are waiting for review.</p>
          </section>
        ) : (
          pendingApplications.map((application) => (
            <article key={application.id} className="card stack-md">
              <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
                <h2>{application.name}</h2>
                <Badge tone={application.requestsInPersonVisit ? 'info' : 'wait'}>
                  {application.requestsInPersonVisit
                    ? 'In-person meeting requested'
                    : 'Online onboarding requested'}
                </Badge>
              </div>
              <p className="type-body">
                {application.contactName} · {application.email} · {application.phone}
              </p>
              <p className="type-body">
                {application.cac} · {application.lga} LGA, {application.state} · {application.address}
              </p>
              <p className="type-small">
                Applied {new Date(application.submittedAt).toLocaleString()}
              </p>
              <Field label="Reason (required to reject)">
                <textarea
                  value={applicationReasons[application.id] ?? ''}
                  onChange={(event) =>
                    setApplicationReasons((current) => ({
                      ...current,
                      [application.id]: event.target.value,
                    }))
                  }
                />
              </Field>
              <div className="row-wrap">
                <Button
                  variant="primary"
                  onClick={() => decideApplication(application.id, 'approved')}
                >
                  Approve and create NGO login
                </Button>
                <Button
                  variant="danger"
                  disabled={!(applicationReasons[application.id] ?? '').trim()}
                  disabledReason="Add a reason before rejecting this application."
                  onClick={() => decideApplication(application.id, 'rejected')}
                >
                  Reject application
                </Button>
              </div>
            </article>
          ))
        ))}

      {tab === 'accounts' && (
        <div className="pg-two">
          <form className="card stack-md" onSubmit={provisionNgo}>
            <h2>Create NGO login</h2>
            <p className="type-small">
              Enter the verified organization and contact details. NGO staff cannot create their
              own login. They must submit registration documents after their first sign-in.
            </p>
            <Field label="NGO legal name">
              <input
                required
                value={ngoForm.name}
                onChange={(event) => setNgoForm({ ...ngoForm, name: event.target.value })}
              />
            </Field>
            <Field label="Contact person">
              <input
                required
                value={ngoForm.contactName}
                onChange={(event) => setNgoForm({ ...ngoForm, contactName: event.target.value })}
              />
            </Field>
            <Field label="Login email">
              <input
                required
                type="email"
                value={ngoForm.email}
                onChange={(event) => setNgoForm({ ...ngoForm, email: event.target.value })}
              />
            </Field>
            <Field label="Phone number">
              <input
                required
                type="tel"
                value={ngoForm.phone}
                onChange={(event) => setNgoForm({ ...ngoForm, phone: event.target.value })}
              />
            </Field>
            <Field label="CAC registration number">
              <input
                required
                value={ngoForm.cac}
                onChange={(event) => setNgoForm({ ...ngoForm, cac: event.target.value })}
              />
            </Field>
            <Field label="State">
              <select
                required
                value={ngoForm.state}
                onChange={(event) =>
                  setNgoForm({ ...ngoForm, state: event.target.value, lga: '' })
                }
              >
                <option value="">Choose a state</option>
                {NIGERIAN_STATES.map((state) => (
                  <option key={state} value={state}>
                    {state}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Local government area (LGA)">
              <LgaSelect
                state={ngoForm.state}
                value={ngoForm.lga}
                onChange={(lga) => setNgoForm({ ...ngoForm, lga })}
              />
            </Field>
            <Field label="Registered address">
              <textarea
                required
                value={ngoForm.address}
                onChange={(event) => setNgoForm({ ...ngoForm, address: event.target.value })}
              />
            </Field>
            <Button variant="primary" type="submit">
              Create NGO login
            </Button>
          </form>

          <section className="card stack-md">
            <h2>Account access</h2>
            {ngos.length === 0 ? (
              <p className="type-body">No NGO accounts yet.</p>
            ) : (
              ngos.map((ngo) => (
                <article key={ngo.id} className="card stack-sm">
                  <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
                    <h3>{ngo.name}</h3>
                    <Badge
                      tone={
                        ngo.status === 'approved'
                          ? 'ok'
                          : ngo.status === 'rejected'
                            ? 'bad'
                            : 'wait'
                      }
                    >
                      {ngo.status === 'invited'
                        ? 'Awaiting documents'
                        : ngo.status === 'pending'
                          ? 'Verification pending'
                          : ngo.status}
                    </Badge>
                  </div>
                  <p className="type-small">
                    {ngo.email} · {ngo.contactName} · {ngo.phone}
                  </p>
                </article>
              ))
            )}
          </section>
        </div>
      )}

      {tab === 'ngos' &&
        (pendingNgos.length === 0 ? (
          <section className="card">
            <p className="type-body">No NGOs are waiting for review.</p>
          </section>
        ) : (
          pendingNgos.map((ngo) => {
            const complete = ngo.documents.length >= 3;
            const reviewed =
              checks[ngo.id] ?? Array.from({ length: NGO_CHECKS.length }, () => false);
            const completeChecks = reviewed.every(Boolean);
            return (
              <article key={ngo.id} className="card stack-md">
                <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
                  <h2>{ngo.name}</h2>
                  <Badge tone={complete ? 'ok' : 'wait'}>
                    {ngo.documents.length} of 3 documents
                  </Badge>
                </div>
                <p className="type-body">
                  {ngo.cac} · {ngo.lga} LGA, {ngo.state} · {ngo.address}
                </p>
                <p className="type-small">
                  Contact: {ngo.contactName} · {ngo.email} · {ngo.phone}
                </p>
                <ul className="stack-sm" aria-label="Submitted documents">
                  {ngo.documents.map((document) => (
                    <li key={document}>
                      {document} ·{' '}
                      <a
                        href="#ngo-documents"
                        onClick={(event) => {
                          event.preventDefault();
                          setMessage('Document preview is sample data; no file is stored.');
                        }}
                      >
                        Open document
                      </a>
                    </li>
                  ))}
                </ul>
                {NGO_CHECKS.map((check, index) => (
                  <label key={check} className="pg-check">
                    <input
                      type="checkbox"
                      checked={reviewed[index]}
                      onChange={() => toggleNgoCheck(ngo.id, index, NGO_CHECKS.length)}
                    />
                    {check}
                  </label>
                ))}
                <Field label="Reason (required to reject)">
                  <textarea
                    value={rejectionReasons[ngo.id] ?? ''}
                    onChange={(event) =>
                      setRejectionReasons((current) => ({
                        ...current,
                        [ngo.id]: event.target.value,
                      }))
                    }
                  />
                </Field>
                <div className="row-wrap">
                  <Button
                    variant="primary"
                    disabled={!complete || !completeChecks}
                    disabledReason={
                      !complete
                        ? 'Approve is disabled until all required documents are submitted.'
                        : 'Complete each document review check before approval.'
                    }
                    onClick={() => decideNgo(ngo.id, 'approved')}
                  >
                    Approve NGO
                  </Button>
                  <Button
                    variant="danger"
                    disabled={!(rejectionReasons[ngo.id] ?? '').trim()}
                    disabledReason="Add a reason before rejecting this NGO."
                    onClick={() => decideNgo(ngo.id, 'rejected')}
                  >
                    Reject
                  </Button>
                </div>
              </article>
            );
          })
        ))}

      {tab === 'evidence' &&
        (reviewQueue.length === 0 ? (
          <section className="card">
            <p className="type-body">No milestone evidence is waiting for review.</p>
          </section>
        ) : (
          reviewQueue.map(({ project, milestone, key }) => {
            const check = evidenceChecks[key] ?? { work: false, amounts: false, note: '' };
            const voters = reviewedBy[key] ?? [];
            const hashMatchesFile = hashMatches[key] ?? false;
            const canApprove =
              hashMatchesFile && check.work && check.amounts && !voters.includes(reviewer);
            return (
              <article key={key} className="card stack-md">
                <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
                  <h2>
                    {milestone.title} · {project.title}
                  </h2>
                  <Badge tone="wait">
                    {milestone.approvals} of {milestone.approvalThreshold} approvals
                  </Badge>
                </div>
                <p className="type-body">
                  {project.ngoName} · {milestone.detailLine}
                </p>
                <div className="card stack-sm">
                  <h3>NGO milestone plan</h3>
                  <p className="type-body">{project.description}</p>
                  <p className="type-body">{milestone.description}</p>
                  <p className="type-small">
                    Requested milestone budget: {formatUsdc(milestone.amount)} of{' '}
                    {formatUsdc(project.goal)}
                  </p>
                </div>
                <div className="card stack-sm">
                  <h3>Evidence files</h3>
                  <ul>
                    {(milestone.evidenceFiles ?? ['Sample evidence']).map((filename) => (
                      <li key={filename}>{filename}</li>
                    ))}
                  </ul>
                  {key.startsWith(`1:1:${SAMPLE_EVIDENCE_HASH}`) && (
                    <Button variant="secondary" size="sm" onClick={downloadSampleEvidence}>
                      Download sample evidence file
                    </Button>
                  )}
                </div>
                <ul aria-label="Evidence checks">
                  <li className="pg-check">
                    <span aria-hidden="true">{hashMatchesFile ? '✓' : '○'}</span>
                    File matches the hash on-chain
                    {hashMatchesFile ? '' : ' — choose the submitted file to verify'}
                  </li>
                  <li className="pg-check">
                    <span aria-hidden="true">–</span>Photo location and time checks are unavailable
                    in this sample.
                  </li>
                </ul>
                <Field label="Select the evidence file(s) to calculate and compare SHA-256 with the stored hash">
                  <input
                    type="file"
                    multiple
                    accept=".pdf,.jpg,.jpeg,.png,.txt,application/pdf,image/jpeg,image/png,text/plain"
                    onChange={(event) => void checkEvidenceHash(key, milestone.evidenceHash, event)}
                  />
                </Field>
                {hashBusy === key && (
                  <p className="type-small" role="status">
                    Calculating SHA-256…
                  </p>
                )}
                <label className="pg-check">
                  <input
                    type="checkbox"
                    checked={check.work}
                    onChange={(event) => setEvidenceCheck(key, 'work', event.target.checked)}
                  />
                  The work shown matches the milestone description
                </label>
                <label className="pg-check">
                  <input
                    type="checkbox"
                    checked={check.amounts}
                    onChange={(event) => setEvidenceCheck(key, 'amounts', event.target.checked)}
                  />
                  The amounts look reasonable for this work
                </label>
                <Field label="Reviewer note (required to reject)">
                  <textarea
                    value={check.note}
                    onChange={(event) => setEvidenceCheck(key, 'note', event.target.value)}
                  />
                </Field>
                <Field label="Reviewing wallet">
                  <select
                    value={reviewer}
                    onChange={(event) => setReviewer(event.target.value as ReviewerId)}
                  >
                    <option value="reviewer-1">Reviewer wallet 1 (demo)</option>
                    <option value="reviewer-2">Reviewer wallet 2 (demo)</option>
                  </select>
                </Field>
                {voters.includes(reviewer) && (
                  <p className="pg-error" role="status">
                    This reviewer has already voted on this evidence.
                  </p>
                )}
                <div className="row-wrap">
                  <Button
                    variant="primary"
                    disabled={!canApprove}
                    disabledReason={
                      !hashMatchesFile
                        ? 'Verify that the evidence hash matches before approving.'
                        : !check.work || !check.amounts
                          ? 'Complete both evidence checks before approving.'
                          : 'This reviewer has already reviewed this evidence.'
                    }
                    onClick={() => decideEvidence(project.id, milestone.index, key, true)}
                  >
                    Approve milestone
                  </Button>
                  <Button
                    variant="danger"
                    disabled={!check.note.trim()}
                    disabledReason="Add a note before rejecting the evidence."
                    onClick={() => decideEvidence(project.id, milestone.index, key, false)}
                  >
                    Reject
                  </Button>
                </div>
              </article>
            );
          })
        ))}

      {tab === 'reports' && (
        <section className="card stack-md">
          {openReports.length === 0 ? (
            <p className="type-body">No open reports.</p>
          ) : (
            <div className="tt-table-wrap">
              <table className="tt-table">
                <thead>
                  <tr>
                    <th>Project</th>
                    <th>Reason</th>
                    <th>Date</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {openReports.map((report) => (
                    <tr key={report.id}>
                      <td>{report.project}</td>
                      <td>{report.reason}</td>
                      <td>{report.date}</td>
                      <td>
                        <div className="row-wrap">
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => {
                              pauseProject(report.projectId);
                              resolveReport(report.id, 'reviewed');
                              setMessage(`${report.project} paused for review.`);
                            }}
                          >
                            Pause project
                          </Button>
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => {
                              resolveReport(report.id, 'dismissed');
                              setMessage('Report dismissed in the demo.');
                            }}
                          >
                            Dismiss
                          </Button>
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => {
                              resolveReport(report.id, 'reviewed');
                              setMessage(`Update requested from ${report.project} NGO.`);
                            }}
                          >
                            Ask NGO for an update
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {tab === 'audit' && (
        <section className="card stack-md">
          <div className="tt-table-wrap">
            <table className="tt-table">
              <thead>
                <tr>
                  <th>When</th>
                  <th>Action</th>
                  <th>Record</th>
                </tr>
              </thead>
              <tbody>
                {auditLog.map((entry) => (
                  <tr key={entry.id}>
                    <td>{entry.when}</td>
                    <td>{entry.action}</td>
                    <td>
                      <span className="type-small">{entry.txHash.slice(0, 12)}…</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Button variant="secondary" onClick={exportAudit}>
            Export audit report (CSV)
          </Button>
        </section>
      )}
    </main>
  );
}

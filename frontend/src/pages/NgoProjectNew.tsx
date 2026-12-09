import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/Button';
import { LgaSelect } from '../components/LgaSelect';
import { useDemoData } from '../hooks/useDemoData';
import { useRole } from '../hooks/useRole';
import { formatUsdc } from '../lib/format';
import { NIGERIAN_STATES } from '../lib/nigeriaStates';
import type { ProjectCategory } from '../lib/seedData';
import { Badge, Field } from './shared';

const CATEGORIES: ProjectCategory[] = [
  'Education',
  'Religious',
  'Health',
  'Community',
  'Water',
  'Relief',
  'Child welfare',
  'Other',
];
interface Row {
  title: string;
  amount: number;
}

export function NgoProjectNew() {
  const navigate = useNavigate();
  const { createProject, ngos } = useDemoData();
  const { userId } = useRole();
  const ngo = ngos.find((item) => item.id === userId);
  const [step, setStep] = useState(1);
  const [b, setB] = useState({
    title: '',
    category: '',
    state: '',
    lga: '',
    summary: '',
    goal: 0,
    deadline: '',
  });
  const [rows, setRows] = useState<Row[]>([
    { title: '', amount: 0 },
    { title: '', amount: 0 },
  ]);
  const [confirm, setConfirm] = useState(false);
  const [error, setError] = useState('');
  const total = rows.reduce((a, r) => a + r.amount, 0);
  const diff = b.goal - total;
  const basicsOk =
    b.title.trim().length >= 8 &&
    b.category &&
    b.state.trim() &&
    b.lga.trim() &&
    b.goal >= 100 &&
    b.deadline &&
    new Date(`${b.deadline}T23:59:59`).getTime() > Date.now();
  const milestonesOk = rows.length >= 2 && rows.every((r) => r.title && r.amount > 0) && diff === 0;
  const patch = (i: number, p: Partial<Row>) =>
    setRows((r) => r.map((x, j) => (j === i ? { ...x, ...p } : x)));
  const move = (i: number, d: number) =>
    setRows((r) => {
      const n = [...r];
      const j = i + d;
      if (j < 0 || j >= n.length) return r;
      [n[i], n[j]] = [n[j], n[i]];
      return n;
    });

  if (!ngo || ngo.status !== 'approved') {
    return (
      <main className="page-shell">
        <p className="pg-error" role="alert">
          Only an administrator-approved NGO can create projects and milestones.
        </p>
      </main>
    );
  }

  return (
    <main className="page-shell stack-md">
      <h1 className="type-page-title">Create a project</h1>
      <p className="type-body" aria-live="polite">
        Step {step} of 3: {['Basics', 'Milestones', 'Review and publish'][step - 1]}
      </p>

      {step === 1 && (
        <section className="card">
          <Field label="Title (at least 8 characters)">
            <input value={b.title} onChange={(e) => setB({ ...b, title: e.target.value })} />
          </Field>
          <Field label="Category">
            <select
              value={b.category}
              onChange={(e) => setB({ ...b, category: e.target.value as ProjectCategory | '' })}
            >
              <option value="">Choose…</option>
              {CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </Field>
          <Field label="State">
            <select
              value={b.state}
              onChange={(e) => setB({ ...b, state: e.target.value, lga: '' })}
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
              state={b.state}
              value={b.lga}
              onChange={(lga) => setB({ ...b, lga })}
            />
          </Field>
          <Field label="Short summary (160 characters)">
            <textarea
              maxLength={160}
              value={b.summary}
              onChange={(e) => setB({ ...b, summary: e.target.value })}
            />
          </Field>
          <Field label="Funding goal (USDC, at least 100)">
            <input
              type="number"
              min={100}
              value={b.goal || ''}
              onChange={(e) => setB({ ...b, goal: Number(e.target.value) })}
            />
          </Field>
          <Field label="Deadline">
            <input
              type="date"
              value={b.deadline}
              onChange={(e) => setB({ ...b, deadline: e.target.value })}
            />
          </Field>
          <Button
            variant="primary"
            disabled={!basicsOk}
            disabledReason="Complete the title, category, location, goal, and future deadline."
            onClick={() => setStep(2)}
          >
            Next
          </Button>
          {!basicsOk && <p className="type-body">Fill every field to continue.</p>}
        </section>
      )}

      {step === 2 && (
        <section className="card stack-md">
          <div className="stack-sm">
            <h2>Break the work into milestones</h2>
            <p className="type-body">
              A milestone is one clear piece of work you can finish and show evidence for. Add a
              short description and the part of your funding goal needed for it.
            </p>
            <p className="pg-note">
              Example for your {formatUsdc(b.goal)} goal: “Buy and deliver materials” (
              {formatUsdc(Math.ceil(b.goal / 2))}), then “Complete the work and submit evidence” (
              {formatUsdc(Math.floor(b.goal / 2))}). Your own milestone amounts must add up to the
              full goal.
            </p>
          </div>
          {rows.map((r, i) => (
            <div key={i} className="card stack-sm" role="group" aria-label={`Milestone ${i + 1}`}>
              <h3>Milestone {i + 1}</h3>
              <Field label="What work will be completed?">
                <input
                  placeholder="For example: Buy and deliver materials"
                  value={r.title}
                  onChange={(e) => patch(i, { title: e.target.value })}
                />
              </Field>
              <Field label="Amount for this milestone (USDC)">
                <input
                  type="number"
                  min={1}
                  value={r.amount || ''}
                  onChange={(e) => patch(i, { amount: Number(e.target.value) })}
                />
              </Field>
              <div className="row-wrap">
                <Button
                  variant="secondary"
                  onClick={() => move(i, -1)}
                  disabled={i === 0}
                  disabledReason="This is already the first milestone."
                >
                  Move earlier
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => move(i, 1)}
                  disabled={i === rows.length - 1}
                  disabledReason="This is already the last milestone."
                >
                  Move later
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => setRows(rows.filter((_, j) => j !== i))}
                  disabled={rows.length <= 2}
                  disabledReason="A project must have at least two milestones."
                >
                  Remove milestone
                </Button>
              </div>
            </div>
          ))}
          {rows.length < 20 && (
            <Button
              variant="secondary"
              onClick={() => setRows([...rows, { title: '', amount: 0 }])}
            >
              Add another milestone
            </Button>
          )}
          <div role="status">
            {diff === 0 ? (
              <Badge tone="ok">
                All of the {formatUsdc(b.goal)} goal is assigned
              </Badge>
            ) : (
              <Badge tone="bad">
                {diff > 0
                  ? `${formatUsdc(diff)} still needs to be assigned`
                  : `Reduce milestone amounts by ${formatUsdc(-diff)}`}
              </Badge>
            )}
          </div>
          <div className="row-wrap">
            <Button variant="secondary" onClick={() => setStep(1)}>
              Back
            </Button>
            <Button
              variant="primary"
              disabled={!milestonesOk}
              disabledReason="Describe at least two milestones and assign the full funding goal."
              onClick={() => setStep(3)}
            >
              Next
            </Button>
          </div>
        </section>
      )}

      {step === 3 && (
        <section className="card stack-md">
          <h2>{b.title}</h2>
          <p className="type-body">
            {b.category} · {b.lga} LGA, {b.state} · goal {formatUsdc(b.goal)} · deadline {b.deadline}
          </p>
          <ol>
            {rows.map((r) => (
              <li key={r.title}>
                {r.title}: {formatUsdc(r.amount)}
              </li>
            ))}
          </ol>
          <p className="pg-note">
            After you publish, the goal, deadline and milestone amounts cannot be changed.
          </p>
          <label className="pg-check">
            <input
              type="checkbox"
              checked={confirm}
              onChange={(e) => setConfirm(e.target.checked)}
            />{' '}
            I understand
          </label>
          <div className="row-wrap">
            <Button variant="secondary" onClick={() => setStep(2)}>
              Back
            </Button>
            <Button
              variant="primary"
              disabled={!confirm}
              disabledReason="Confirm the project details before publishing."
              onClick={() => {
                try {
                  const id = createProject({
                    ngoId: ngo.id,
                    ngoName: ngo.name,
                    title: b.title,
                    description: b.summary,
                    category: b.category as ProjectCategory,
                    state: b.state,
                    lga: b.lga,
                    goal: b.goal,
                    deadline: b.deadline,
                    milestones: rows,
                  });
                  setError('');
                  navigate(`/ngo/projects/${id}`);
                } catch (reason) {
                  setError(
                    reason instanceof Error ? reason.message : 'Project could not be created.',
                  );
                }
              }}
            >
              Publish sample project
            </Button>
          </div>
          {error && (
            <p className="pg-error" role="alert">
              {error}
            </p>
          )}
        </section>
      )}
    </main>
  );
}

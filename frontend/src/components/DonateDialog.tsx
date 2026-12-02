import { useEffect, useId, useRef, useState, type FormEvent } from 'react';

import type { ProjectSummary } from '../lib/seedData';
import { useDemoData } from '../hooks/useDemoData';
import { Button } from './Button';

interface DonateDialogProps {
  project: ProjectSummary;
  label?: string;
  milestoneIndex?: number;
  disabled?: boolean;
  disabledReason?: string;
}

type Step = 'details' | 'approve' | 'donate' | 'done';

export function DonateDialog({
  project,
  label = 'Donate',
  milestoneIndex,
  disabled = false,
  disabledReason,
}: DonateDialogProps) {
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState('');
  const [sponsored, setSponsored] = useState(
    milestoneIndex === undefined ? '' : String(milestoneIndex),
  );
  const [anonymous, setAnonymous] = useState(false);
  const [step, setStep] = useState<Step>('details');
  const [error, setError] = useState('');
  const [txHash, setTxHash] = useState('');
  const dialogRef = useRef<HTMLDialogElement>(null);
  const headingId = useId();
  const { donate } = useDemoData();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  function close() {
    setOpen(false);
    setStep('details');
    setError('');
  }

  function submitDetails(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
      setError('Enter an amount greater than zero.');
      return;
    }
    setError('');
    setStep('approve');
  }

  function confirmDonation() {
    try {
      const hash = donate(
        project.id,
        Number(amount),
        sponsored === '' ? undefined : Number(sponsored),
        anonymous,
      );
      setTxHash(hash);
      setError('');
      setStep('done');
    } catch (reason) {
      setError(
        reason instanceof Error ? reason.message : 'The demo donation could not be completed.',
      );
    }
  }

  return (
    <>
      <Button
        variant="primary"
        disabled={disabled}
        disabledReason={disabledReason}
        onClick={() => setOpen(true)}
      >
        {label}
      </Button>
      <dialog
        ref={dialogRef}
        className="tt-dialog"
        aria-labelledby={headingId}
        onClose={() => setOpen(false)}
      >
        {step === 'done' ? (
          <div className="stack-md">
            <h2 id={headingId} className="type-section-title">
              Donation added to the demo
            </h2>
            <p className="type-body">
              {amount} USDC is now shown for {project.title}. No wallet transaction was sent.
            </p>
            <p className="type-small" style={{ overflowWrap: 'anywhere' }}>
              Demo transaction: {txHash}
            </p>
            <Button variant="primary" onClick={close}>
              Done
            </Button>
          </div>
        ) : step === 'approve' ? (
          <div className="stack-md">
            <h2 id={headingId} className="type-section-title">
              Review your donation
            </h2>
            <p className="type-body">
              You are donating {amount} USDC to {project.title}. Funds are shown as held until
              milestones are approved.
            </p>
            {sponsored !== '' && (
              <p className="type-small">
                Applies to: {project.milestones[Number(sponsored)]?.title ?? 'Selected milestone'}
              </p>
            )}
            <p className="pg-note">
              Demo only: token approval and donation are simulated locally. No transaction will be
              sent.
            </p>
            {error && (
              <p className="pg-error" role="alert">
                {error}
              </p>
            )}
            <div className="row-wrap">
              <Button variant="secondary" onClick={() => setStep('details')}>
                Back
              </Button>
              <Button variant="primary" onClick={() => setStep('donate')}>
                Allow USDC
              </Button>
            </div>
          </div>
        ) : step === 'donate' ? (
          <div className="stack-md">
            <h2 id={headingId} className="type-section-title">
              Confirm donation
            </h2>
            <p className="type-body">
              USDC allowance is simulated. Add this donation to the sample project data?
            </p>
            {error && (
              <p className="pg-error" role="alert">
                {error}
              </p>
            )}
            <div className="row-wrap">
              <Button variant="secondary" onClick={() => setStep('approve')}>
                Back
              </Button>
              <Button variant="primary" onClick={confirmDonation}>
                Donate
              </Button>
            </div>
          </div>
        ) : (
          <form className="stack-md" onSubmit={submitDetails}>
            <h2 id={headingId} className="type-section-title">
              Donate to {project.title}
            </h2>
            <label className="pg-field">
              <span>Amount (USDC)</span>
              <input
                autoFocus
                type="number"
                min="0.01"
                step="0.01"
                required
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
              />
            </label>
            {milestoneIndex === undefined && (
              <label className="pg-field">
                <span>Apply to</span>
                <select value={sponsored} onChange={(event) => setSponsored(event.target.value)}>
                  <option value="">Whole project</option>
                  {project.milestones.map((milestone) => (
                    <option key={milestone.index} value={milestone.index}>
                      {milestone.title}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <label className="pg-check">
              <input
                type="checkbox"
                checked={anonymous}
                onChange={(event) => setAnonymous(event.target.checked)}
              />
              <span>Hide my name in the public list</span>
            </label>
            {error && (
              <p className="pg-error" role="alert">
                {error}
              </p>
            )}
            <p className="type-small">This prototype uses sample data. No funds are transferred.</p>
            <div className="row-wrap">
              <Button variant="secondary" onClick={close}>
                Cancel
              </Button>
              <Button variant="primary" type="submit">
                Continue
              </Button>
            </div>
          </form>
        )}
      </dialog>
    </>
  );
}

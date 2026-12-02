import { useEffect, useId, useRef, useState, type FormEvent } from 'react';

import { useDemoData } from '../hooks/useDemoData';
import { Button } from './Button';

interface ReportDialogProps {
  projectId: string;
  projectTitle: string;
}

export function ReportDialog({ projectId, projectTitle }: ReportDialogProps) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const dialogRef = useRef<HTMLDialogElement>(null);
  const headingId = useId();
  const { reportProject } = useDemoData();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      reportProject(projectId, reason);
      setSubmitted(true);
      setError('');
    } catch (reasonError) {
      setError(
        reasonError instanceof Error ? reasonError.message : 'The report could not be saved.',
      );
    }
  }

  function close() {
    setOpen(false);
    setSubmitted(false);
    setReason('');
    setError('');
  }

  return (
    <>
      <Button variant="secondary" size="sm" onClick={() => setOpen(true)}>
        Report this project
      </Button>
      <dialog
        ref={dialogRef}
        className="tt-dialog"
        aria-labelledby={headingId}
        onClose={() => setOpen(false)}
      >
        {submitted ? (
          <div className="stack-md">
            <h2 id={headingId} className="type-section-title">
              Report received
            </h2>
            <p className="type-body">
              An admin can now review your report for {projectTitle}. This is saved in the local
              demo only.
            </p>
            <Button variant="primary" onClick={close}>
              Done
            </Button>
          </div>
        ) : (
          <form className="stack-md" onSubmit={submit}>
            <h2 id={headingId} className="type-section-title">
              Report {projectTitle}
            </h2>
            <label className="pg-field">
              <span>What should the reviewer check?</span>
              <textarea
                required
                minLength={8}
                value={reason}
                onChange={(event) => setReason(event.target.value)}
              />
            </label>
            {error && (
              <p className="pg-error" role="alert">
                {error}
              </p>
            )}
            <p className="type-small">Your report is sample data and is not sent to a service.</p>
            <div className="row-wrap">
              <Button variant="secondary" onClick={close}>
                Cancel
              </Button>
              <Button variant="primary" type="submit">
                Submit report
              </Button>
            </div>
          </form>
        )}
      </dialog>
    </>
  );
}

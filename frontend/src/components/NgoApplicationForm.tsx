import { useState, type FormEvent } from 'react';

import { Button } from './Button';
import { useDemoData, type NewDemoNgoApplication } from '../hooks/useDemoData';

const EMPTY_APPLICATION: NewDemoNgoApplication = {
  name: '',
  contactName: '',
  email: '',
  phone: '',
  cac: '',
  state: '',
  address: '',
  requestsInPersonVisit: false,
};

export function NgoApplicationForm() {
  const { submitNgoApplication } = useDemoData();
  const [form, setForm] = useState(EMPTY_APPLICATION);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  function update<K extends keyof NewDemoNgoApplication>(
    key: K,
    value: NewDemoNgoApplication[K],
  ) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      submitNgoApplication(form);
      setSubmitted(true);
      setError('');
      setForm(EMPTY_APPLICATION);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'The application could not be saved.');
    }
  }

  if (submitted) {
    return (
      <div className="tt-application-success stack-sm" role="status">
        <h3>Application received</h3>
        <p>
          Your application is now in the TrustTrail admin review queue for this browser demo. It
          has not been sent to a company or saved on a server.
        </p>
        <Button variant="secondary" onClick={() => setSubmitted(false)}>
          Submit another application
        </Button>
      </div>
    );
  }

  return (
    <form className="tt-ngo-application stack-sm" onSubmit={submit}>
      <label className="pg-field">
        <span>NGO legal name</span>
        <input
          required
          minLength={2}
          value={form.name}
          onChange={(event) => update('name', event.target.value)}
        />
      </label>
      <label className="pg-field">
        <span>Contact person</span>
        <input
          required
          value={form.contactName}
          onChange={(event) => update('contactName', event.target.value)}
        />
      </label>
      <label className="pg-field">
        <span>Email</span>
        <input
          required
          type="email"
          autoComplete="email"
          value={form.email}
          onChange={(event) => update('email', event.target.value)}
        />
      </label>
      <label className="pg-field">
        <span>Phone number</span>
        <input
          required
          type="tel"
          autoComplete="tel"
          value={form.phone}
          onChange={(event) => update('phone', event.target.value)}
        />
      </label>
      <label className="pg-field">
        <span>CAC registration number</span>
        <input
          required
          value={form.cac}
          onChange={(event) => update('cac', event.target.value)}
        />
      </label>
      <label className="pg-field">
        <span>State where your NGO operates</span>
        <input
          required
          autoComplete="address-level1"
          value={form.state}
          onChange={(event) => update('state', event.target.value)}
        />
      </label>
      <label className="pg-field">
        <span>Registered address</span>
        <textarea
          required
          autoComplete="street-address"
          value={form.address}
          onChange={(event) => update('address', event.target.value)}
        />
      </label>
      <label className="pg-check">
        <input
          type="checkbox"
          checked={form.requestsInPersonVisit}
          onChange={(event) => update('requestsInPersonVisit', event.target.checked)}
        />
        <span>Ask TrustTrail to arrange an in-person NGO verification meeting.</span>
      </label>
      <p className="type-small">
        The requested visit is a demo preference only. Add TrustTrail's confirmed office locations
        and contact details before accepting real applications.
      </p>
      {error && (
        <p className="pg-error" role="alert">
          {error}
        </p>
      )}
      <Button variant="primary" type="submit">
        Apply to join TrustTrail
      </Button>
    </form>
  );
}

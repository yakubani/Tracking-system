import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';

import { Button } from '../components/Button';
import { useRole } from '../hooks/useRole';
import { Field, Tabs } from './shared';

type AccountMode = 'login' | 'register';

interface DonorForm {
  name: string;
  email: string;
  password: string;
  agree: boolean;
}

export function DonorAccount() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { signIn, role, isAuthenticated, donorAccountCreated } = useRole();
  const navigate = useNavigate();
  const [form, setForm] = useState<DonorForm>({
    name: '',
    email: '',
    password: '',
    agree: false,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const requestedMode: AccountMode =
    searchParams.get('mode') === 'register' ? 'register' : 'login';
  const mode: AccountMode = donorAccountCreated ? 'login' : requestedMode;

  function setField<K extends keyof DonorForm>(key: K, value: DonorForm[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function setMode(nextMode: AccountMode) {
    const next = new URLSearchParams(searchParams);
    if (nextMode === 'login') {
      next.delete('mode');
    } else {
      next.set('mode', nextMode);
    }
    setSearchParams(next, { replace: true });
    setErrors({});
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    const email = form.email.trim();

    if (mode === 'register' && form.name.trim().length < 2) {
      nextErrors.name = 'Enter your full name.';
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (form.password.length < 10) {
      nextErrors.password = 'Use at least 10 characters for your password.';
    }
    if (mode === 'register' && !form.agree) {
      nextErrors.agree = 'Please confirm this is a prototype on a test network.';
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    signIn('donor');
    navigate('/impact');
  }

  if (isAuthenticated && role === 'donor') {
    return <Navigate to="/impact" replace />;
  }

  return (
    <main className="page-shell stack-md pg-narrow">
      <h1 className="type-page-title">Donor account</h1>
      <p className="type-body">
        {donorAccountCreated
          ? 'Sign in to your donor account. Your account status is kept only for this browser session.'
          : 'Sign in or create your donor account here. This frontend demo keeps account status only for this browser session.'}
      </p>
      <div className="card stack-md">
        {!donorAccountCreated && (
          <Tabs<AccountMode>
            value={mode}
            onChange={setMode}
            tabs={[
              { id: 'login', label: 'Sign in' },
              { id: 'register', label: 'Create account' },
            ]}
          />
        )}

        <form className="stack-md" onSubmit={submit} noValidate>
          {mode === 'register' && (
            <Field label="Full name" error={errors.name}>
              <input
                value={form.name}
                onChange={(event) => setField('name', event.target.value)}
                autoComplete="name"
                required
              />
            </Field>
          )}
          <Field label="Email" error={errors.email}>
            <input
              type="email"
              value={form.email}
              onChange={(event) => setField('email', event.target.value)}
              autoComplete="email"
              required
            />
          </Field>
          <Field label="Password" error={errors.password}>
            <input
              type="password"
              value={form.password}
              onChange={(event) => setField('password', event.target.value)}
              autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
              minLength={10}
              required
            />
          </Field>
          {mode === 'register' && (
            <>
              <p className="type-small">Use at least 10 characters.</p>
              <label className="pg-check">
                <input
                  type="checkbox"
                  checked={form.agree}
                  onChange={(event) => setField('agree', event.target.checked)}
                />
                <span>I understand this is a prototype on a test network.</span>
              </label>
              {errors.agree && (
                <span className="pg-error" role="alert">
                  {errors.agree}
                </span>
              )}
            </>
          )}
          <Button variant="primary" type="submit">
            {mode === 'register' ? 'Create donor account' : 'Sign in'}
          </Button>
        </form>

        <p className="type-small">
          NGO team? <Link to="/login?account=ngo">Sign in to your NGO account</Link>
        </p>
      </div>
    </main>
  );
}

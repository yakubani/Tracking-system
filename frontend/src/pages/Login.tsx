import { useMemo, useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';

import { Button } from '../components/Button';
import { useDemoData } from '../hooks/useDemoData';
import { useRole } from '../hooks/useRole';
import { Field } from './shared';

export function Login() {
  const { signIn, role, isAuthenticated, donorAccountCreated } = useRole();
  const { ngos, setNgoPassword } = useDemoData();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const isNgoLogin = searchParams.get('account') === 'ngo';
  const from = (location.state as { from?: string } | null)?.from;
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');

  const normalizedEmail = email.trim().toLowerCase();
  const matchedNgo = useMemo(
    () => ngos.find((ngo) => ngo.email.toLowerCase() === normalizedEmail),
    [ngos, normalizedEmail],
  );
  const isFirstNgoLogin = Boolean(matchedNgo?.temporaryPassword === password && password);

  function redirectFor(role: 'donor' | 'ngo') {
    const allowedFrom =
      (role === 'ngo' && from?.startsWith('/ngo')) ||
      (role === 'donor' && from === '/impact');
    const fallback = role === 'ngo' ? '/ngo' : '/impact';
    navigate(allowedFrom && from ? from : fallback, { replace: true });
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');

    if (!/^\S+@\S+\.\S+$/.test(normalizedEmail)) {
      setError('Enter a valid email address.');
      return;
    }

    if (matchedNgo) {
      if (matchedNgo.temporaryPassword === password) {
        if (newPassword.length < 12) {
          setError('Set a new password with at least 12 characters to use the one-time password.');
          return;
        }
        if (newPassword !== confirmPassword) {
          setError('The new passwords do not match.');
          return;
        }
        try {
          setNgoPassword(matchedNgo.id, newPassword);
        } catch (reason) {
          setError(reason instanceof Error ? reason.message : 'The password could not be changed.');
          return;
        }
      } else if (!matchedNgo.password || matchedNgo.password !== password) {
        setError('Email or password is incorrect. NGO accounts must be created by an admin.');
        return;
      }
      signIn('ngo', matchedNgo.id);
      redirectFor('ngo');
      return;
    }

    if (password.length < 10) {
      setError('Use at least 10 characters for the donor demo password.');
      return;
    }
    signIn('donor');
    redirectFor('donor');
  }

  if (isAuthenticated && role === 'donor') {
    return <Navigate to="/impact" replace />;
  }
  if (searchParams.get('account') === 'donor') {
    return <Navigate to="/account" replace />;
  }
  if (searchParams.get('account') === 'admin') {
    return <Navigate to="/admin-access" replace />;
  }

  return (
    <main className="page-shell stack-md pg-narrow">
      <h1 className="type-page-title">{isNgoLogin ? 'NGO sign in' : 'Sign in'}</h1>
      <p className="type-body">
        {isNgoLogin
          ? 'Use the email and password issued by a TrustTrail administrator. On first sign-in, replace your one-time password with a new password.'
          : 'Use your authorized account credentials to continue. Donors can sign in or create an account from the Donor account page.'}
      </p>
      <form className="card stack-md" onSubmit={submit} noValidate>
        <Field label="Email">
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="username"
            required
          />
        </Field>
        <Field label={isFirstNgoLogin ? 'One-time password' : 'Password'}>
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="current-password"
            required
          />
        </Field>
        {isFirstNgoLogin && (
          <>
            <p className="pg-note">
              This one-time password is ready to use. Choose a new password to complete sign-in.
            </p>
            <Field label="New password (at least 12 characters)">
              <input
                type="password"
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                autoComplete="new-password"
                minLength={12}
                required
              />
            </Field>
            <Field label="Confirm new password">
              <input
                type="password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                autoComplete="new-password"
                required
              />
            </Field>
          </>
        )}
        {error && (
          <p className="pg-error" role="alert">
            {error}
          </p>
        )}
        <Button variant="primary" type="submit">
          Sign in
        </Button>
        <p className="type-body">
          {isNgoLogin ? (
            <>
              Donor? <Link to="/account">Open donor account</Link>
            </>
          ) : (
            <>
              {donorAccountCreated ? (
                <Link to="/account">Donor account</Link>
              ) : (
                <>
                  New donor? <Link to="/account?mode=register">Create a donor account</Link>
                </>
              )}
              {' · '}
              NGO? <Link to="/login?account=ngo">Sign in as an NGO</Link>
            </>
          )}
        </p>
      </form>
    </main>
  );
}

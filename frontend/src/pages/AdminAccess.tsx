import { Link } from 'react-router-dom';

export function AdminAccess() {
  return (
    <main className="page-shell stack-md pg-narrow">
      <h1 className="type-page-title">TrustTrail Admin sign-in</h1>
      <section className="card stack-md" aria-labelledby="admin-access-title">
        <h2 className="type-section-title" id="admin-access-title">
          Secure administrator login is not available yet
        </h2>
        <p className="type-body">
          This frontend-only demo cannot securely verify a personal administrator account. No admin
          password is requested or stored here.
        </p>
        <p className="type-body">
          The admin dashboard should only be enabled after authentication is handled by a trusted
          server. Don&apos;t enter real credentials into this demo.
        </p>
        <Link className="tt-button tt-button--secondary" to="/">
          Return to welcome page
        </Link>
      </section>
    </main>
  );
}

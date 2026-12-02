import { Link } from 'react-router-dom';

import { NgoApplicationForm } from '../components/NgoApplicationForm';
import { StatusBadge } from '../components/StatusBadge';
import { useRole } from '../hooks/useRole';

export function Welcome() {
  const { role, isAuthenticated, donorAccountCreated } = useRole();
  const donorAlreadySignedIn = isAuthenticated && role === 'donor';

  return (
    <main className="page-shell stack-lg tt-home">
      <section className="tt-hero" aria-labelledby="welcome-title">
        <div className="tt-hero__copy stack-md">
          <StatusBadge tone="blue">TrustTrail · transparent community giving</StatusBadge>
          <h1 id="welcome-title" className="type-hero">
            Welcome to a <span className="tt-home__accent">clearer way to give.</span>
          </h1>
          <p className="type-body">
            Explore projects from verified Nigerian NGOs, follow their milestones, and review
            progress as work is completed. Donors and NGO teams have separate sign-in paths.
          </p>
          <div className="tt-home__hero-actions">
            <Link to="/explore" className="tt-button tt-button--primary">
              Explore projects
            </Link>
            <Link
              to={donorAlreadySignedIn ? '/impact' : '/account'}
              className="tt-button tt-button--secondary"
            >
              {donorAlreadySignedIn ? 'My impact' : 'Donor sign in'}
            </Link>
          </div>
          {!donorAccountCreated && (
            <Link to="/account?mode=register" className="tt-home__partner-link">
              New to TrustTrail? Create a donor account
            </Link>
          )}
        </div>

        <aside className="tt-hero__card stack-md" aria-label="TrustTrail account portals">
          <div className="stack-sm">
            <span className="tt-home__eyebrow">Choose your portal</span>
            <h2 className="type-section-title">Your TrustTrail account</h2>
          </div>
          <article className="tt-info-card">
            <h3 className="type-card-title">For donors</h3>
            <p className="type-body">
              Browse public projects, donate, and track your giving from your personal dashboard.
            </p>
            <Link to="/explore" className="tt-button tt-button--secondary">
              Browse projects
            </Link>
          </article>
          <article className="tt-info-card">
            <h3 className="type-card-title">For NGO teams</h3>
            <p className="type-body">
              Sign in with the account created for your organization by a TrustTrail administrator.
            </p>
            <Link to="/login?account=ngo" className="tt-button tt-button--secondary">
              NGO sign in
            </Link>
          </article>
        </aside>
      </section>

      <section
        id="how-it-works"
        className="tt-home__section stack-md"
        aria-labelledby="how-it-works-title"
      >
        <div className="tt-home__section-heading stack-sm">
          <span className="tt-home__eyebrow">A clear path from giving to proof</span>
          <h2 id="how-it-works-title" className="type-section-title">
            Built around verified progress
          </h2>
          <p className="type-body">
            TrustTrail checks NGO registration and reviews milestone submissions before funds can
            move. Projects are available to browse while donations remain subject to the project
            status.
          </p>
        </div>
        <div className="tt-project-grid tt-home__steps">
          <article className="tt-info-card">
            <span className="tt-info-card__number">01</span>
            <h3 className="type-card-title">NGOs apply and verify</h3>
            <p className="type-body">
              Organizations share their details and registration documents. Admins verify each NGO
              before enabling project management.
            </p>
          </article>
          <article className="tt-info-card">
            <span className="tt-info-card__number">02</span>
            <h3 className="type-card-title">Donors choose a project</h3>
            <p className="type-body">
              View active campaigns, locations, funding goals, and milestone plans before choosing
              where to give.
            </p>
          </article>
          <article className="tt-info-card">
            <span className="tt-info-card__number">03</span>
            <h3 className="type-card-title">Admins review milestone evidence</h3>
            <p className="type-body">
              The TrustTrail team cross-checks submitted files, milestone details, and reported
              spending before approving a release.
            </p>
          </article>
        </div>
      </section>

      <section id="ngo-partner" className="tt-ngo-partner" aria-labelledby="ngo-partner-title">
        <div className="tt-ngo-partner__intro stack-md">
          <span className="tt-home__eyebrow">For nonprofit organizations</span>
          <h2 id="ngo-partner-title" className="type-section-title">
            Bring your work to TrustTrail
          </h2>
          <p className="type-body">
            Apply to become a TrustTrail NGO partner. Our team reviews your organization details,
            confirms registration documents, and creates your login after approval.
          </p>
          <ol className="tt-ngo-partner__steps">
            <li>Send your organization and contact details.</li>
            <li>Request an in-person verification meeting if that is easier for your team.</li>
            <li>After review, receive a one-time login and submit your supporting files.</li>
            <li>Create milestone plans; admins cross-check evidence before fund releases.</li>
          </ol>
          <p className="type-small">
            This application is a browser demo only. It is not delivered to a TrustTrail office.
          </p>
        </div>
        <div className="tt-ngo-partner__form card">
          <h3 className="type-card-title">NGO partnership application</h3>
          <NgoApplicationForm />
        </div>
      </section>
    </main>
  );
}

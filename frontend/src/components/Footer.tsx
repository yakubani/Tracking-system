import { Link } from 'react-router-dom';

import { useRole } from '../hooks/useRole';
import { Logo } from './Logo';

export function Footer() {
  const { role, isAuthenticated } = useRole();
  const donorAlreadySignedIn = isAuthenticated && role === 'donor';

  return (
    <footer className="tt-footer">
      <div className="tt-footer__inner">
        <div className="tt-footer__brand">
          <Link to="/" className="tt-navbar__brand" aria-label="TrustTrail home">
            <Logo size={30} showWordmark />
          </Link>
          <p>
            Support community projects with milestone-based funding and evidence reviewed by the
            TrustTrail team.
          </p>
        </div>
        <nav className="tt-footer__nav" aria-label="Footer navigation">
          <div className="tt-footer__column">
            <h2>Explore</h2>
            <Link to="/explore">Browse projects</Link>
            <Link to="/#how-it-works">How TrustTrail works</Link>
          </div>
          <div className="tt-footer__column">
            <h2>Get involved</h2>
            {donorAlreadySignedIn ? (
              <Link to="/impact">My impact</Link>
            ) : (
              <Link to="/account">Donor account</Link>
            )}
            <Link to="/login?account=ngo">NGO sign in</Link>
            <Link to="/#ngo-partner">Apply as an NGO</Link>
          </div>
        </nav>
      </div>
      <div className="tt-footer__bottom">
        <span>© {new Date().getFullYear()} TrustTrail</span>
        <span>Frontend demo · Sample data only · No live donations</span>
      </div>
    </footer>
  );
}

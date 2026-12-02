import { useEffect, useId, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

import { useRole, type UserRole } from '../hooks/useRole';
import { Logo } from './Logo';
import { WalletButton } from './WalletButton';

interface NavItem {
  label: string;
  to: string;
}

const ROLE_LINKS: Record<UserRole, NavItem[]> = {
  guest: [
    { label: 'Home', to: '/' },
    { label: 'Explore', to: '/explore' },
  ],
  donor: [
    { label: 'Home', to: '/' },
    { label: 'Explore', to: '/explore' },
    { label: 'My impact', to: '/impact' },
  ],
  ngo: [
    { label: 'Home', to: '/' },
    { label: 'Explore', to: '/explore' },
    { label: 'NGO desk', to: '/ngo' },
  ],
  admin: [{ label: 'Admin desk', to: '/admin' }],
};

function isNavItemActive(currentPath: string, currentSearch: string, targetPath: string): boolean {
  const [targetRoute, targetQuery] = targetPath.split('?');
  if (targetRoute === '/') return currentPath === '/';
  if (targetRoute === '/explore') {
    return currentPath === '/explore' || currentPath.startsWith('/projects/');
  }
  if (targetQuery) return currentPath === targetRoute && currentSearch === `?${targetQuery}`;
  return currentPath === targetRoute || currentPath.startsWith(`${targetRoute}/`);
}

export interface NavbarProps {
  /** Overrides role for static styleguide previews */
  previewRole?: UserRole;
  /** Overrides active pathname for static styleguide previews */
  previewPath?: string;
  /** Overrides wallet address for static styleguide previews */
  previewAddress?: string;
  /** Renders without sticky positioning when embedded in styleguide */
  preview?: boolean;
}

export function Navbar({ previewRole, previewPath, previewAddress, preview = false }: NavbarProps) {
  const { role: liveRole, isAuthenticated, donorAccountCreated, signOut } = useRole();
  const location = useLocation();
  const navId = useId();
  const accountMenuId = useId();
  const accountMenuRef = useRef<HTMLDetailsElement>(null);
  const accountToggleRef = useRef<HTMLElement>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const activeRole = previewRole ?? liveRole;
  const activePath = previewPath ?? location.pathname;
  const signOutTarget =
    activeRole === 'donor' ? '/account' : activeRole === 'ngo' ? '/login?account=ngo' : '/login';
  const links = isAuthenticated
    ? [...ROLE_LINKS[activeRole], { label: 'Sign out', to: signOutTarget }]
    : ROLE_LINKS[activeRole];

  useEffect(() => {
    setMobileMenuOpen(false);
    if (accountMenuRef.current) accountMenuRef.current.open = false;
  }, [location.hash, location.pathname, location.search]);

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      if (accountMenuRef.current?.open) {
        accountMenuRef.current.open = false;
        accountToggleRef.current?.focus();
      }
      if (mobileMenuOpen) setMobileMenuOpen(false);
    };
    document.addEventListener('keydown', closeOnEscape);
    return () => document.removeEventListener('keydown', closeOnEscape);
  }, [mobileMenuOpen]);

  return (
    <header className={`tt-navbar ${preview ? 'tt-navbar--preview' : ''}`}>
      <div className="tt-navbar__inner">
        <Link to="/" className="tt-navbar__brand" aria-label="TrustTrail home">
          <Logo size={28} showWordmark responsiveWordmark />
        </Link>

        <div className="tt-navbar__right">
          <nav
            id={navId}
            className={`tt-navbar__links ${mobileMenuOpen ? 'tt-navbar__links--open' : ''}`}
            aria-label="Primary navigation"
          >
            {links.map((item) => {
              const active = isNavItemActive(activePath, location.search, item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`tt-navbar__link ${active ? 'tt-navbar__link--active' : ''}`}
                  aria-current={active ? 'page' : undefined}
                  onClick={() => {
                    if (item.label === 'Sign out') signOut();
                    setMobileMenuOpen(false);
                  }}
                >
                  {item.label}
                </Link>
              );
            })}
            {activeRole === 'guest' && (
              <details className="tt-navbar__account" ref={accountMenuRef}>
                <summary
                  className="tt-navbar__link tt-navbar__account-toggle"
                  aria-controls={accountMenuId}
                  ref={accountToggleRef}
                >
                  Account
                </summary>
                <div className="tt-navbar__account-menu" id={accountMenuId}>
                  <section className="tt-navbar__account-group" aria-labelledby={`${accountMenuId}-donors`}>
                    <h2 className="tt-navbar__account-heading" id={`${accountMenuId}-donors`}>
                      Donors
                    </h2>
                    <Link className="tt-navbar__account-item" to="/account">
                      Sign in
                    </Link>
                    {!donorAccountCreated && (
                      <Link className="tt-navbar__account-item" to="/account?mode=register">
                        Create account
                      </Link>
                    )}
                  </section>
                  <section className="tt-navbar__account-group" aria-labelledby={`${accountMenuId}-ngos`}>
                    <h2 className="tt-navbar__account-heading" id={`${accountMenuId}-ngos`}>
                      NGO teams
                    </h2>
                    <Link className="tt-navbar__account-item" to="/login?account=ngo">
                      NGO sign in
                    </Link>
                    <Link className="tt-navbar__account-item" to="/#ngo-partner">
                      Apply as an NGO
                    </Link>
                  </section>
                  <section className="tt-navbar__account-group" aria-labelledby={`${accountMenuId}-admin`}>
                    <h2 className="tt-navbar__account-heading" id={`${accountMenuId}-admin`}>
                      TrustTrail Admin
                    </h2>
                    <Link className="tt-navbar__account-item" to="/admin-access">
                      Admin sign-in (not enabled)
                    </Link>
                  </section>
                </div>
              </details>
            )}
          </nav>

          <WalletButton previewAddress={previewAddress} />
          <button
            type="button"
            className="tt-navbar__menu-toggle"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-controls={navId}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((open) => !open)}
          >
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
              {mobileMenuOpen ? (
                <path d="m6 6 12 12M18 6 6 18" />
              ) : (
                <path d="M3 6h18M3 12h18M3 18h18" />
              )}
            </svg>
          </button>
        </div>
      </div>
    </header>
  );
}

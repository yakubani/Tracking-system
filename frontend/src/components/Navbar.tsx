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
  const accountToggleRef = useRef<HTMLButtonElement>(null);
  const mobileMenuToggleRef = useRef<HTMLButtonElement>(null);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const activeRole = previewRole ?? liveRole;
  const activePath = previewPath ?? location.pathname;
  const signOutTarget =
    activeRole === 'donor' ? '/account' : activeRole === 'ngo' ? '/login?account=ngo' : '/login';
  const links = isAuthenticated
    ? [...ROLE_LINKS[activeRole], { label: 'Sign out', to: signOutTarget }]
    : ROLE_LINKS[activeRole];
  const closeAccountMenu = () => {
    setAccountMenuOpen(false);
    setMobileMenuOpen(false);
  };

  useEffect(() => {
    setMobileMenuOpen(false);
    setAccountMenuOpen(false);
  }, [location.hash, location.pathname, location.search]);

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      if (accountMenuOpen) {
        setAccountMenuOpen(false);
        accountToggleRef.current?.focus();
      }
      if (mobileMenuOpen) {
        setMobileMenuOpen(false);
        mobileMenuToggleRef.current?.focus();
      }
    };
    document.addEventListener('keydown', closeOnEscape);
    return () => document.removeEventListener('keydown', closeOnEscape);
  }, [accountMenuOpen, mobileMenuOpen]);

  return (
    <header className={`tt-navbar ${preview ? 'tt-navbar--preview' : ''}`}>
      {activeRole === 'guest' && accountMenuOpen && (
        <button
          type="button"
          className="tt-navbar__backdrop"
          aria-label="Close account menu"
          tabIndex={-1}
          onClick={closeAccountMenu}
        />
      )}
      <div className="tt-navbar__inner">
        <Link to="/" className="tt-navbar__brand" aria-label="TrustTrail home">
          <Logo size={36} showWordmark inverse />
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
                    setAccountMenuOpen(false);
                    setMobileMenuOpen(false);
                  }}
                >
                  {item.label}
                </Link>
              );
            })}
            {activeRole === 'guest' && (
              <div className="tt-navbar__account">
                <button
                  type="button"
                  className="tt-navbar__link tt-navbar__account-toggle"
                  aria-controls={accountMenuId}
                  aria-expanded={accountMenuOpen}
                  ref={accountToggleRef}
                  onClick={() => setAccountMenuOpen((open) => !open)}
                >
                  Account
                </button>
                <div
                  className="tt-navbar__account-menu"
                  id={accountMenuId}
                  hidden={!accountMenuOpen}
                >
                  <section className="tt-navbar__account-group" aria-labelledby={`${accountMenuId}-donors`}>
                    <h2 className="tt-navbar__account-heading" id={`${accountMenuId}-donors`}>
                      Donors
                    </h2>
                    <Link
                      className="tt-navbar__account-item"
                      to="/account"
                      onClick={closeAccountMenu}
                    >
                      Sign in
                    </Link>
                    {!donorAccountCreated && (
                      <Link
                        className="tt-navbar__account-item"
                        to="/account?mode=register"
                        onClick={closeAccountMenu}
                      >
                        Create account
                      </Link>
                    )}
                  </section>
                  <section className="tt-navbar__account-group" aria-labelledby={`${accountMenuId}-ngos`}>
                    <h2 className="tt-navbar__account-heading" id={`${accountMenuId}-ngos`}>
                      NGO teams
                    </h2>
                    <Link
                      className="tt-navbar__account-item"
                      to="/login?account=ngo"
                      onClick={closeAccountMenu}
                    >
                      NGO sign in
                    </Link>
                    <Link
                      className="tt-navbar__account-item"
                      to="/#ngo-partner"
                      onClick={closeAccountMenu}
                    >
                      Apply as an NGO
                    </Link>
                  </section>
                  <section className="tt-navbar__account-group" aria-labelledby={`${accountMenuId}-admin`}>
                    <h2 className="tt-navbar__account-heading" id={`${accountMenuId}-admin`}>
                      TrustTrail Admin
                    </h2>
                    <Link
                      className="tt-navbar__account-item"
                      to="/admin-access"
                      onClick={closeAccountMenu}
                    >
                      Admin sign-in (not enabled)
                    </Link>
                  </section>
                </div>
              </div>
            )}
            <WalletButton previewAddress={previewAddress} />
          </nav>

          <button
            type="button"
            className="tt-navbar__menu-toggle"
            ref={mobileMenuToggleRef}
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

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
    { label: 'Explore', to: '/' },
    { label: 'Sign in', to: '/login' },
  ],
  donor: [
    { label: 'Explore', to: '/' },
    { label: 'My impact', to: '/impact' },
  ],
  ngo: [
    { label: 'Explore', to: '/' },
    { label: 'NGO desk', to: '/ngo' },
  ],
  admin: [{ label: 'Admin desk', to: '/admin' }],
};

function isNavItemActive(currentPath: string, targetPath: string): boolean {
  if (targetPath === '/') {
    return (
      currentPath === '/' || currentPath === '/explore' || currentPath.startsWith('/projects/')
    );
  }
  return currentPath === targetPath || currentPath.startsWith(`${targetPath}/`);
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
  const { role: liveRole } = useRole();
  const location = useLocation();

  const activeRole = previewRole ?? liveRole;
  const activePath = previewPath ?? location.pathname;
  const links = ROLE_LINKS[activeRole];

  return (
    <header className={`tt-navbar ${preview ? 'tt-navbar--preview' : ''}`}>
      <div className="tt-navbar__inner">
        <Link to="/" className="tt-navbar__brand" aria-label="TrustTrail home">
          <Logo size={28} showWordmark responsiveWordmark />
        </Link>

        <div className="tt-navbar__right">
          <nav className="tt-navbar__links" aria-label="Primary navigation">
            {links.map((item) => {
              const active = isNavItemActive(activePath, item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`tt-navbar__link ${active ? 'tt-navbar__link--active' : ''}`}
                  aria-current={active ? 'page' : undefined}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <WalletButton previewAddress={previewAddress} />
        </div>
      </div>
    </header>
  );
}

import { useEffect, useState } from 'react';

import { Alert } from '../components/Alert';
import { Button } from '../components/Button';
import { EmptyState, ErrorBanner } from '../components/EmptyState';
import { Logo } from '../components/Logo';
import { Navbar } from '../components/Navbar';
import { StatusBadge } from '../components/StatusBadge';
import { Toast } from '../components/Toast';
import { TrancheBar } from '../components/TrancheBar';
import { TxLink } from '../components/TxLink';
import { WalletButton, WrongNetworkBanner } from '../components/WalletButton';
import { useRole, type UserRole } from '../hooks/useRole';
import { useToast } from '../hooks/useToast';
import {
  formatDate,
  formatDaysLeft,
  formatNairaEstimate,
  formatShortAddress,
  formatUsdc,
} from '../lib/format';

type ThemeChoice = 'system' | 'light' | 'dark';

const SAMPLE_TX_HASH = '0x8f2c4a19d3e7b105a98123456789abcdef0123456789abcdef01234567894a19';
const SAMPLE_ADDRESS = '0x7a34b9028c11223344556677889900aabbcc91c';

function ThemeShowcase({ theme }: { theme: 'light' | 'dark' }) {
  const title = theme === 'light' ? 'Light mode' : 'Dark mode';

  return (
    <section
      data-theme={theme}
      aria-label={`${title} component showcase`}
      style={{
        backgroundColor: 'var(--bg)',
        color: 'var(--ink)',
        border: '1px solid var(--line)',
        borderRadius: 'var(--radius)',
        padding: 'var(--space-5)',
      }}
    >
      <div className="stack-lg">
        <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
          <h2 className="type-page-title">{title}</h2>
          <StatusBadge tone="blue">
            {theme === 'light' ? 'Daylight surface' : 'Dark surface'}
          </StatusBadge>
        </div>

        {/* Brand & Logo */}
        <div className="card stack-md">
          <h3 className="type-section-title">Logo &amp; brand mark</h3>
          <div className="row-wrap" style={{ gap: 'var(--space-5)' }}>
            <div className="row-wrap">
              <Logo size={40} showWordmark={false} />
              <span className="type-small">TrustTrail shield mark</span>
            </div>
            <div
              className="type-section-title"
              style={{ display: 'inline-flex', alignItems: 'center' }}
            >
              <Logo size={36} showWordmark inverse={theme === 'dark'} />
            </div>
          </div>
        </div>

        {/* Typography */}
        <div className="card stack-md">
          <h3 className="type-section-title">Typography & colour tokens</h3>
          <div className="stack-sm">
            <div className="type-hero">Hero 34–58 px</div>
            <div className="type-page-title">Page title 30–44 px</div>
            <div className="type-section-title">Section title 22 px</div>
            <div className="type-card-title">Card title 19–20 px</div>
            <p className="type-body">
              Body 16 px / 1.55 in Public Sans — line length capped under 75 characters for easy
              reading across mobile and desktop screens.
            </p>
            <p className="type-small">Small 14 px muted caption text</p>
            <div>
              <span className="type-badge">Badge 12.5 px semibold</span>
            </div>
          </div>
        </div>

        {/* Navbar states & wrong network banner */}
        <div className="card stack-md">
          <h3 className="type-section-title">Navbar per role & wrong-network banner</h3>
          <div className="stack-md">
            <div>
              <p className="type-small" style={{ marginBottom: 8 }}>
                Signed out + disconnected wallet
              </p>
              <Navbar preview previewRole="guest" previewPath="/" previewAddress="" />
            </div>
            <div>
              <p className="type-small" style={{ marginBottom: 8 }}>
                Donor + connected wallet
              </p>
              <Navbar
                preview
                previewRole="donor"
                previewPath="/impact"
                previewAddress={SAMPLE_ADDRESS}
              />
            </div>
            <div>
              <p className="type-small" style={{ marginBottom: 8 }}>
                NGO + connected wallet
              </p>
              <Navbar
                preview
                previewRole="ngo"
                previewPath="/ngo"
                previewAddress={SAMPLE_ADDRESS}
              />
            </div>
            <div>
              <p className="type-small" style={{ marginBottom: 8 }}>
                Admin + connected wallet
              </p>
              <Navbar
                preview
                previewRole="admin"
                previewPath="/admin"
                previewAddress={SAMPLE_ADDRESS}
              />
            </div>
            <div>
              <p className="type-small" style={{ marginBottom: 8 }}>
                Wrong-network banner & connected warning indicator
              </p>
              <div className="stack-sm">
                <WalletButton previewAddress={SAMPLE_ADDRESS} previewWrongNetwork />
                <WrongNetworkBanner previewVisible />
              </div>
            </div>
          </div>
        </div>

        {/* Buttons */}
        <div className="card stack-md">
          <h3 className="type-section-title">Buttons</h3>
          <div className="row-wrap">
            <Button variant="primary">Donate</Button>
            <Button variant="secondary">Sponsor this milestone</Button>
            <Button variant="danger">Reject</Button>
            <Button
              variant="primary"
              disabled
              disabledReason="Record spending for milestone 1 first. ₦320,000 is still undocumented."
            >
              Withdraw funds
            </Button>
          </div>
        </div>

        {/* StatusBadge */}
        <div className="card stack-md">
          <h3 className="type-section-title">StatusBadge</h3>
          <div className="row-wrap">
            <StatusBadge tone="green">Verified NGO</StatusBadge>
            <StatusBadge tone="green">Withdrawn · fully documented</StatusBadge>
            <StatusBadge tone="amber">Evidence under review</StatusBadge>
            <StatusBadge tone="blue">Documented</StatusBadge>
            <StatusBadge tone="red">Withdrawal blocked</StatusBadge>
            <StatusBadge tone="neutral">Pending</StatusBadge>
          </div>
        </div>

        {/* TrancheBar */}
        <div className="card stack-md">
          <h3 className="type-section-title">TrancheBar</h3>
          <div className="stack-md">
            <div>
              <p className="type-small" style={{ marginBottom: 6 }}>
                Fully withdrawn &amp; documented (Foundation · 1,000 USDC)
              </p>
              <TrancheBar
                budget={1000}
                withdrawn={1000}
                spent={1000}
                isFinished
                label="Foundation milestone"
              />
            </div>
            <div>
              <p className="type-small" style={{ marginBottom: 6 }}>
                Finished withdrawal with undocumented spending (Walls &amp; roof · 1,200 USDC)
              </p>
              <TrancheBar
                budget={1200}
                withdrawn={1200}
                spent={1000}
                isFinished
                label="Walls and roof milestone"
              />
            </div>
            <div>
              <p className="type-small" style={{ marginBottom: 6 }}>
                Not yet withdrawn (Furniture · 800 USDC)
              </p>
              <TrancheBar budget={800} withdrawn={0} spent={0} label="Furniture milestone" />
            </div>
          </div>
        </div>

        {/* Alerts */}
        <div className="card stack-md">
          <h3 className="type-section-title">Alerts</h3>
          <div className="stack-sm">
            <Alert variant="amber" title="Withdrawal blocked">
              Record spending for milestone 1 first.{' '}
              {formatNairaEstimate(200, { includeAbout: false })} is still undocumented.
            </Alert>
            <Alert variant="red" title="Project cancelled">
              Unspent funds can be claimed as a pro-rata refund from My impact.
            </Alert>
            <Alert variant="blue" title="Approval progress">
              1 of 2 reviewers have approved this milestone evidence.
            </Alert>
            <Alert variant="green" title="Milestone approved">
              Funds are ready to withdraw to the NGO wallet.
            </Alert>
          </div>
        </div>

        {/* EmptyState, ErrorBanner, Toast, TxLink, Formatters */}
        <div className="card stack-md">
          <h3 className="type-section-title">EmptyState, ErrorBanner, Toast &amp; TxLink</h3>
          <EmptyState
            title="No projects match"
            description="Clear filters to see all verified NGO projects."
            action={<Button variant="secondary">Clear filters</Button>}
          />
          <ErrorBanner
            title="Could not load project details"
            message="Check your network connection and reload the page."
            action={<Button variant="secondary">Try again</Button>}
          />
          <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
            <Toast message="Milestone approved" inline />
            <TxLink txHash={SAMPLE_TX_HASH} label="Chain record" />
          </div>
          <p className="type-small">
            Formatters: {formatUsdc(3000)} ({formatNairaEstimate(3000)}) ·{' '}
            {formatShortAddress(SAMPLE_ADDRESS)} · {formatDate('2026-11-27T11:00:00Z')} ·{' '}
            {formatDaysLeft(Date.now() + 14 * 24 * 60 * 60 * 1000)}
          </p>
        </div>
      </div>
    </section>
  );
}

export function Styleguide() {
  const { role, setRole } = useRole();
  const { showToast } = useToast();
  const [themeChoice, setThemeChoice] = useState<ThemeChoice>('system');

  useEffect(() => {
    const root = document.documentElement;
    if (themeChoice === 'system') {
      root.removeAttribute('data-theme');
    } else {
      root.setAttribute('data-theme', themeChoice);
    }
    return () => {
      root.removeAttribute('data-theme');
    };
  }, [themeChoice]);

  return (
    <main className="page-shell stack-lg">
      <div className="stack-sm">
        <h1 className="type-page-title">TrustTrail Design System</h1>
        <p className="type-body">
          Every Phase 7 foundation component rendered in both light and dark mode. Use Tab to
          inspect keyboard focus outlines.
        </p>
      </div>

      {/* Interactive controls for live Navbar, Toast, and page theme */}
      <div className="card stack-md">
        <h2 className="type-section-title">Live shell controls</h2>
        <div className="row-wrap">
          <span className="type-small">Active navbar role:</span>
          {(['guest', 'donor', 'ngo'] as UserRole[]).map((item) => (
            <Button
              key={item}
              size="sm"
              variant={role === item ? 'primary' : 'secondary'}
              onClick={() => setRole(item)}
            >
              {item === 'guest' ? 'Signed out' : item.toUpperCase()}
            </Button>
          ))}
        </div>
        <div className="row-wrap">
          <span className="type-small">Page theme:</span>
          {(['system', 'light', 'dark'] as ThemeChoice[]).map((choice) => (
            <Button
              key={choice}
              size="sm"
              variant={themeChoice === choice ? 'primary' : 'secondary'}
              onClick={() => setThemeChoice(choice)}
            >
              {choice[0].toUpperCase() + choice.slice(1)}
            </Button>
          ))}
          <Button variant="secondary" size="sm" onClick={() => showToast('Milestone approved')}>
            Trigger 2.6 s Toast
          </Button>
        </div>
      </div>

      <ThemeShowcase theme="light" />
      <ThemeShowcase theme="dark" />
    </main>
  );
}

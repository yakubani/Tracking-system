export interface LogoProps {
  /** Icon pixel size (width and height) */
  size?: number;
  /** Whether to render the TrustTrail wordmark alongside the icon */
  showWordmark?: boolean;
  /** When true, hides wordmark below 820 px per Navbar spec 6.4 */
  responsiveWordmark?: boolean;
}

export function Logo({ size = 28, showWordmark = true, responsiveWordmark = false }: LogoProps) {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 'var(--space-2)',
      }}
    >
      <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true">
        <rect
          x="1"
          y="1"
          width="38"
          height="38"
          rx="9"
          fill="var(--surface)"
          stroke="var(--line)"
          strokeWidth="2"
        />
        <rect x="7" y="9" width="26" height="7" rx="3.5" fill="var(--green-soft)" />
        <rect x="7" y="9" width="16" height="7" rx="3.5" fill="var(--green)" />
        <rect x="7" y="18.5" width="26" height="7" rx="3.5" fill="var(--green-soft)" />
        <rect x="7" y="18.5" width="16" height="7" rx="3.5" fill="var(--green)" />
        <rect x="7" y="28" width="20" height="4" rx="2" fill="var(--blue)" />
        <circle cx="30" cy="30" r="2.5" fill="var(--blue)" />
      </svg>
      {showWordmark ? (
        <span className={responsiveWordmark ? 'tt-navbar__wordmark' : undefined}>TrustTrail</span>
      ) : null}
    </span>
  );
}

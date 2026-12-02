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
        <circle cx="20" cy="20" r="19" fill="var(--brand-blue)" />
        <path
          d="m10.5 26.5 7-7 4.5 4 8-10"
          stroke="white"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="30" cy="13.5" r="2.2" fill="white" />
      </svg>
      {showWordmark ? (
        <span className={responsiveWordmark ? 'tt-navbar__wordmark' : undefined}>TrustTrail</span>
      ) : null}
    </span>
  );
}

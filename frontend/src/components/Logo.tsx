export interface LogoProps {
  /** Icon pixel size (width and height) */
  size?: number;
  /** Whether to render the TrustTrail wordmark alongside the icon */
  showWordmark?: boolean;
  /** Use the light wordmark for dark backgrounds */
  inverse?: boolean;
}

export function Logo({ size = 28, showWordmark = true, inverse = false }: LogoProps) {
  return (
    <img
      src={
        showWordmark
          ? inverse
            ? '/logo-full-inverse.svg'
            : '/logo-full.svg'
          : '/logo-mark.svg'
      }
      alt={showWordmark ? 'TrustTrail' : 'TrustTrail logo mark'}
      width={showWordmark ? Math.round((size * 204) / 44) : size}
      height={size}
      style={{ flexShrink: 0 }}
    />
  );
}

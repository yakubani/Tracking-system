import { config, SUPPORTED_CHAINS } from './config';

const USDC_DECIMALS = 6;

/**
 * Converts a raw 6-decimal USDC bigint or numeric USDC value into a plain number.
 */
export function toUsdcNumber(amount: number | bigint): number {
  if (typeof amount === 'bigint') {
    return Number(amount) / 10 ** USDC_DECIMALS;
  }
  return amount;
}

/**
 * Formats an amount in USDC (e.g. "3,000 USDC").
 * Accepts either a plain USDC number or a 6-decimal bigint.
 */
export function formatUsdc(amount: number | bigint, maximumFractionDigits = 2): string {
  const numeric = toUsdcNumber(amount);
  const formatted = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits,
  }).format(numeric);
  return `${formatted} USDC`;
}

/**
 * Formats an optional Naira estimate from a USDC amount using the configured rate.
 */
export function formatNairaEstimate(
  amount: number | bigint,
  options: { includeAbout?: boolean; rate?: number } = {},
): string {
  const { includeAbout = true, rate = config.ngnPerUsdc } = options;
  const numericUsdc = toUsdcNumber(amount);
  const naira = Math.round(numericUsdc * rate);
  const formatted = new Intl.NumberFormat('en-NG').format(naira);
  return includeAbout ? `about ₦${formatted} (estimate)` : `₦${formatted}`;
}

/**
 * Formats a date from an ISO string, Date, or Unix timestamp (seconds or milliseconds).
 */
export function formatDate(value: string | number | Date): string {
  let date: Date;
  if (value instanceof Date) {
    date = value;
  } else if (typeof value === 'number') {
    // Treat 10-digit values as seconds (EVM block timestamps)
    date = new Date(value < 1e12 ? value * 1000 : value);
  } else {
    date = new Date(value);
  }

  if (Number.isNaN(date.getTime())) {
    return 'Unknown date';
  }

  return new Intl.DateTimeFormat('en-NG', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

/**
 * Returns a short countdown string until a deadline (ISO string, Date, or timestamp).
 */
export function formatDaysLeft(deadline: string | number | Date): string {
  const target =
    deadline instanceof Date
      ? deadline.getTime()
      : typeof deadline === 'number'
        ? deadline < 1e12
          ? deadline * 1000
          : deadline
        : new Date(deadline).getTime();

  const diffMs = target - Date.now();
  if (Number.isNaN(diffMs) || diffMs <= 0) {
    return 'Ended';
  }
  const days = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  return days === 1 ? '1 day left' : `${days} days left`;
}

/**
 * Shortens an EVM address for display, e.g. "0x7a3…91c".
 */
export function formatShortAddress(address: string, start = 5, end = 3): string {
  if (!address || address.length <= start + end + 1) {
    return address;
  }
  return `${address.slice(0, start)}…${address.slice(-end)}`;
}

/**
 * Shortens a transaction hash for display, e.g. "0x8f2c…4a19".
 */
export function formatShortHash(hash: string): string {
  return formatShortAddress(hash, 6, 4);
}

/**
 * Builds a block explorer URL for a transaction hash on the configured/active chain.
 */
export function getTxExplorerUrl(txHash: string, chainId: number = config.chainId): string | null {
  const base = SUPPORTED_CHAINS[chainId]?.explorerUrl;
  if (!base) {
    return null;
  }
  return `${base}/tx/${txHash}`;
}

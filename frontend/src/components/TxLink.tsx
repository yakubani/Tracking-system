import { config } from '../lib/config';
import { formatShortHash, getTxExplorerUrl } from '../lib/format';

export interface TxLinkProps {
  txHash: string;
  chainId?: number;
  label?: string;
  compact?: boolean;
}

export function TxLink({ txHash, chainId = config.chainId, label, compact = false }: TxLinkProps) {
  const url = getTxExplorerUrl(txHash, chainId);
  const text = label ?? formatShortHash(txHash);
  const classes = `tt-txlink ${compact ? 'tt-txlink--compact' : ''}`;

  if (!url) {
    return (
      <span className={classes} title={txHash}>
        {text}
      </span>
    );
  }

  return (
    <a
      className={classes}
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`View transaction ${txHash} on block explorer`}
    >
      <span>{text}</span>
      <span aria-hidden="true">↗</span>
    </a>
  );
}

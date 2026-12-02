import { useConnectModal } from '@rainbow-me/rainbowkit';
import { useEffect, useRef, useState } from 'react';
import { useAccount, useChainId, useDisconnect, useSwitchChain } from 'wagmi';

import { config, SUPPORTED_CHAINS } from '../lib/config';
import { formatShortAddress } from '../lib/format';
import { Button } from './Button';

export interface WalletButtonProps {
  /** Optional static address for styleguide previews */
  previewAddress?: string;
  /** Optional wrong-network indicator for styleguide previews */
  previewWrongNetwork?: boolean;
}

export function WalletButton({ previewAddress, previewWrongNetwork }: WalletButtonProps) {
  const { address: liveAddress, isConnected: liveConnected } = useAccount();
  const liveChainId = useChainId();
  const { disconnect } = useDisconnect();
  const { chains, switchChain, isPending: isSwitching } = useSwitchChain();
  const { openConnectModal } = useConnectModal();

  const [menuOpen, setMenuOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const isPreview = previewAddress !== undefined;
  const address = isPreview ? previewAddress : liveAddress;
  const isConnected = isPreview ? Boolean(previewAddress) : liveConnected;
  const isWrongNetwork = isPreview
    ? Boolean(previewWrongNetwork)
    : isConnected && liveChainId !== config.chainId;

  useEffect(() => {
    if (!menuOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };

    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [menuOpen]);

  if (!isConnected || !address) {
    return (
      <div className="tt-wallet">
        <button
          type="button"
          className="tt-wallet__trigger tt-wallet__trigger--connect"
          aria-label="Connect wallet"
          onClick={() => {
            if (!isPreview) {
              openConnectModal?.();
            }
          }}
        >
          <span className="tt-wallet__connect-full">Connect wallet</span>
          <span className="tt-wallet__connect-short" aria-hidden="true">
            Connect
          </span>
        </button>
      </div>
    );
  }

  return (
    <div className="tt-wallet" ref={containerRef}>
      <button
        type="button"
        className="tt-wallet__trigger"
        aria-haspopup="menu"
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen((prev) => !prev)}
      >
        <span
          className={`tt-wallet__dot ${isWrongNetwork ? 'tt-wallet__dot--wrong' : ''}`}
          aria-hidden="true"
        />
        <span>{formatShortAddress(address)}</span>
        <span aria-hidden="true">▾</span>
      </button>

      {menuOpen ? (
        <div className="tt-wallet__menu" role="menu">
          <div className="tt-wallet__menu-label">Switch network</div>
          {(isPreview
            ? Object.values(SUPPORTED_CHAINS).map((c) => ({ id: c.id, name: c.name }))
            : chains
          ).map((chain) => {
            const active = !isPreview && chain.id === liveChainId;
            return (
              <button
                key={chain.id}
                type="button"
                role="menuitem"
                className="tt-wallet__menu-item"
                disabled={isSwitching || active}
                onClick={() => {
                  if (!isPreview) {
                    switchChain({ chainId: chain.id });
                  }
                  setMenuOpen(false);
                }}
              >
                <span>{chain.name}</span>
                {active ? <span aria-label="Current network">✓</span> : null}
              </button>
            );
          })}

          <div className="tt-wallet__divider" />
          <button
            type="button"
            role="menuitem"
            className="tt-wallet__menu-item tt-wallet__menu-item--danger"
            onClick={() => {
              if (!isPreview) {
                disconnect();
              }
              setMenuOpen(false);
            }}
          >
            Disconnect
          </button>
        </div>
      ) : null}
    </div>
  );
}

export interface WrongNetworkBannerProps {
  /** Force banner visible in styleguide previews */
  previewVisible?: boolean;
}

export function WrongNetworkBanner({ previewVisible = false }: WrongNetworkBannerProps) {
  const { isConnected } = useAccount();
  const chainId = useChainId();
  const { switchChain, isPending } = useSwitchChain();

  const shouldShow = previewVisible || (isConnected && chainId !== config.chainId);

  if (!shouldShow) {
    return null;
  }

  return (
    <div className="tt-network-banner" role="alert">
      <div className="tt-network-banner__inner">
        <span>Switch your wallet to {config.chainName} to continue.</span>
        <Button
          variant="danger"
          size="sm"
          disabled={isPending}
          onClick={() => {
            if (!previewVisible) {
              switchChain({ chainId: config.chainId });
            }
          }}
        >
          {isPending ? 'Switching…' : 'Switch network'}
        </Button>
      </div>
    </div>
  );
}

import '@rainbow-me/rainbowkit/styles.css';

import { getDefaultConfig, RainbowKitProvider } from '@rainbow-me/rainbowkit';
import { metaMaskWallet } from '@rainbow-me/rainbowkit/wallets';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { http, WagmiProvider } from 'wagmi';
import { baseSepolia, hardhat, polygonAmoy } from 'wagmi/chains';

import { ToastProvider } from '../components/Toast';
import { DemoDataProvider } from '../hooks/useDemoData';
import { RoleProvider } from '../hooks/useRole';
import { config } from '../lib/config';

const wagmiConfig = getDefaultConfig({
  appName: 'TrustTrail',
  projectId: config.walletConnectProjectId,
  chains: [baseSepolia, polygonAmoy, hardhat],
  wallets: [{ groupName: 'MetaMask', wallets: [metaMaskWallet] }],
  transports: {
    [baseSepolia.id]: http(config.chainId === baseSepolia.id ? config.rpcUrl : undefined),
    [polygonAmoy.id]: http(config.chainId === polygonAmoy.id ? config.rpcUrl : undefined),
    [hardhat.id]: http(),
  },
  ssr: false,
});

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
    },
  },
});

interface AppProvidersProps {
  children: ReactNode;
}

export function AppProviders({ children }: AppProvidersProps) {
  return (
    <WagmiProvider config={wagmiConfig}>
      <QueryClientProvider client={queryClient}>
        <RainbowKitProvider>
          <RoleProvider>
            <DemoDataProvider>
              <ToastProvider>{children}</ToastProvider>
            </DemoDataProvider>
          </RoleProvider>
        </RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
}

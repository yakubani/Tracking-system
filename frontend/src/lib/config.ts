import type { Address } from 'viem';

const ZERO_ADDRESS = '0x0000000000000000000000000000000000000000' as Address;

export interface ChainInfo {
  id: number;
  name: string;
  explorerUrl: string;
}

export const SUPPORTED_CHAINS: Record<number, ChainInfo> = {
  84532: {
    id: 84532,
    name: 'Base Sepolia',
    explorerUrl: 'https://sepolia.basescan.org',
  },
  80002: {
    id: 80002,
    name: 'Polygon Amoy',
    explorerUrl: 'https://amoy.polygonscan.com',
  },
  31337: {
    id: 31337,
    name: 'Hardhat Local',
    explorerUrl: '',
  },
};

const chainId = Number(import.meta.env.VITE_CHAIN_ID || 84532);

export const config = {
  apiUrl: import.meta.env.VITE_API_URL || 'http://localhost:4000',
  chainId,
  chainName: SUPPORTED_CHAINS[chainId]?.name ?? 'Base Sepolia',
  rpcUrl: import.meta.env.VITE_RPC_URL || 'https://sepolia.base.org',
  contractAddress: (import.meta.env.VITE_CONTRACT_ADDRESS || ZERO_ADDRESS) as Address,
  tokenAddress: (import.meta.env.VITE_TOKEN_ADDRESS || ZERO_ADDRESS) as Address,
  walletConnectProjectId: import.meta.env.VITE_WALLETCONNECT_PROJECT_ID || 'demo',
  ngnPerUsdc: Number(import.meta.env.VITE_NGN_PER_USDC || 1600),
} as const;

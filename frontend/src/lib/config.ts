import type { Address } from 'viem';

const ZERO_ADDRESS = '0x0000000000000000000000000000000000000000' as Address;

export const config = {
  apiUrl: import.meta.env.VITE_API_URL || 'http://localhost:4000',
  chainId: Number(import.meta.env.VITE_CHAIN_ID || 84532),
  rpcUrl: import.meta.env.VITE_RPC_URL || 'https://sepolia.base.org',
  contractAddress: (import.meta.env.VITE_CONTRACT_ADDRESS || ZERO_ADDRESS) as Address,
  tokenAddress: (import.meta.env.VITE_TOKEN_ADDRESS || ZERO_ADDRESS) as Address,
  walletConnectProjectId: import.meta.env.VITE_WALLETCONNECT_PROJECT_ID || 'demo',
  ngnPerUsdc: Number(import.meta.env.VITE_NGN_PER_USDC || 1600),
} as const;

import { sepolia } from 'wagmi/chains';

export const NETWORK_CONFIG = {
  chainId: 11155111,
  name: "Sepolia",
  rpcUrl: process.env.NEXT_PUBLIC_SEPOLIA_RPC_URL!,
  blockExplorer: "https://sepolia.etherscan.io",
  faucet: "https://sepoliafaucet.com",
} as const;

export const CONTRACT_ADDRESSES = {
  CrowdfundFactory: process.env.NEXT_PUBLIC_FACTORY_ADDRESS! as `0x${string}`,
  ConditionalIntentManager: process.env.NEXT_PUBLIC_INTENT_MANAGER_ADDRESS! as `0x${string}`,
} as const;

export const IPFS_CONFIG = {
  pinataGateway: process.env.NEXT_PUBLIC_PINATA_GATEWAY!,
  ipfsGateway: process.env.NEXT_PUBLIC_IPFS_GATEWAY!,
} as const;

export const APP_CONFIG = {
  name: process.env.NEXT_PUBLIC_APP_NAME!,
  url: process.env.NEXT_PUBLIC_APP_URL!,
  supportedChain: sepolia,
} as const;
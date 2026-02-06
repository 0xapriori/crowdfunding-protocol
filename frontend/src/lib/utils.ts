import { type ClassValue, clsx } from "clsx";
import { formatEther, parseEther } from 'viem';

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

// Amount utilities
export const parseEtherSafe = (value: string): bigint | null => {
  try {
    if (!value.trim()) return null;
    const parsed = parseFloat(value);
    if (isNaN(parsed) || parsed < 0) return null;
    return parseEther(value);
  } catch {
    return null;
  }
};

export const formatEtherSafe = (value: bigint): string => {
  try {
    return formatEther(value);
  } catch {
    return '0';
  }
};

export const formatCurrency = (value: bigint, decimals: number = 4): string => {
  const formatted = formatEther(value);
  const parsed = parseFloat(formatted);
  return parsed.toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: decimals,
  });
};

export const formatCompactNumber = (num: number): string => {
  if (num >= 1e9) {
    return (num / 1e9).toFixed(1) + 'B';
  }
  if (num >= 1e6) {
    return (num / 1e6).toFixed(1) + 'M';
  }
  if (num >= 1e3) {
    return (num / 1e3).toFixed(1) + 'K';
  }
  return num.toString();
};

// Time utilities
export const formatTimeRemaining = (seconds: number): string => {
  if (seconds <= 0) return 'Ended';
  
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  
  if (days > 0) {
    return `${days}d ${hours}h left`;
  }
  if (hours > 0) {
    return `${hours}h ${minutes}m left`;
  }
  return `${minutes}m left`;
};

export const formatRelativeTime = (timestamp: number): string => {
  const now = Date.now() / 1000;
  const diff = now - timestamp;
  
  if (diff < 60) return 'Just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 2592000) return `${Math.floor(diff / 86400)}d ago`;
  
  return new Date(timestamp * 1000).toLocaleDateString();
};

// Address utilities
export const truncateAddress = (address: string): string => {
  if (!address) return '';
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
};

export const isValidAddress = (address: string): boolean => {
  return /^0x[a-fA-F0-9]{40}$/.test(address);
};

// URL utilities
export const buildExplorerUrl = (address: string): string => {
  return `https://sepolia.etherscan.io/address/${address}`;
};

export const buildTxUrl = (txHash: string): string => {
  return `https://sepolia.etherscan.io/tx/${txHash}`;
};

// Validation utilities
export const validateCampaignForm = (data: any): string[] => {
  const errors: string[] = [];
  
  if (!data.title?.trim()) {
    errors.push('Campaign title is required');
  }
  
  if (!data.description?.trim()) {
    errors.push('Campaign description is required');
  }
  
  if (!data.fundingGoal || data.fundingGoal <= 0n) {
    errors.push('Funding goal must be greater than 0');
  }
  
  if (!data.deadline || data.deadline <= BigInt(Math.floor(Date.now() / 1000))) {
    errors.push('Deadline must be in the future');
  }
  
  if (data.bonusRate < 0n || data.bonusRate > 10000n) {
    errors.push('Bonus rate must be between 0% and 100%');
  }
  
  if (!data.minContribution || data.minContribution <= 0n) {
    errors.push('Minimum contribution must be greater than 0');
  }
  
  if (data.maxContribution > 0n && data.maxContribution < data.minContribution) {
    errors.push('Maximum contribution must be greater than minimum');
  }
  
  return errors;
};

// Success probability calculation (simple heuristic)
export const calculateSuccessProbability = (
  raisedAmount: bigint,
  fundingGoal: bigint,
  timeRemaining: number,
  contributorCount: number
): number => {
  const percentFunded = Number((raisedAmount * 100n) / fundingGoal);
  const daysRemaining = timeRemaining / 86400;
  
  // Base probability from funding progress
  let probability = Math.min(percentFunded, 95);
  
  // Adjust for time remaining
  if (daysRemaining < 1) {
    probability *= 0.8; // Last day penalty
  } else if (daysRemaining > 30) {
    probability *= 0.9; // Too much time penalty
  }
  
  // Adjust for momentum (contributor count)
  if (contributorCount > 50) {
    probability *= 1.1;
  } else if (contributorCount < 10) {
    probability *= 0.9;
  }
  
  // Ensure bounds
  return Math.max(0, Math.min(100, probability));
};

// Progress bar color based on percentage
export const getProgressColor = (percentage: number): string => {
  if (percentage >= 100) return 'bg-green-500';
  if (percentage >= 75) return 'bg-blue-500';
  if (percentage >= 50) return 'bg-yellow-500';
  if (percentage >= 25) return 'bg-orange-500';
  return 'bg-red-500';
};

// Category mapping
export const CAMPAIGN_CATEGORIES = [
  'DeFi',
  'Gaming',
  'NFT',
  'Infrastructure',
  'Tools',
  'Education',
  'Social',
  'Other',
] as const;

export type CampaignCategory = typeof CAMPAIGN_CATEGORIES[number];

// Local storage utilities
export const storage = {
  get: (key: string) => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : null;
    } catch {
      return null;
    }
  },
  
  set: (key: string, value: any) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Silent fail
    }
  },
  
  remove: (key: string) => {
    try {
      localStorage.removeItem(key);
    } catch {
      // Silent fail
    }
  },
};
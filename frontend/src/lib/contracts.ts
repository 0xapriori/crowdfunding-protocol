import { getContract, createPublicClient, http } from 'viem';
import { sepolia } from 'viem/chains';
import { CONTRACT_ADDRESSES, NETWORK_CONFIG } from './config';
import { 
  CROWDFUND_FACTORY_ABI, 
  CAMPAIGN_ABI, 
  CONDITIONAL_INTENT_MANAGER_ABI 
} from '@/contracts/abis';

// Create public client for reading contract data
export const publicClient = createPublicClient({
  chain: sepolia,
  transport: http(NETWORK_CONFIG.rpcUrl),
});

// Get contract instances
export const getCrowdfundFactory = () => {
  return getContract({
    address: CONTRACT_ADDRESSES.CrowdfundFactory,
    abi: CROWDFUND_FACTORY_ABI,
    client: publicClient,
  });
};

export const getCampaign = (campaignAddress: `0x${string}`) => {
  return getContract({
    address: campaignAddress,
    abi: CAMPAIGN_ABI,
    client: publicClient,
  });
};

export const getConditionalIntentManager = () => {
  return getContract({
    address: CONTRACT_ADDRESSES.ConditionalIntentManager,
    abi: CONDITIONAL_INTENT_MANAGER_ABI,
    client: publicClient,
  });
};

// Contract read functions
export const contractReads = {
  // Factory reads
  async getCampaignCount() {
    const factory = getCrowdfundFactory();
    return await factory.read.campaignCounter();
  },

  async getCampaignData(campaignId: bigint) {
    const factory = getCrowdfundFactory();
    return await factory.read.campaigns([campaignId]);
  },

  async getAllCampaigns() {
    const factory = getCrowdfundFactory();
    const count = await factory.read.campaignCounter();
    
    if (count === 0n) return [];

    const campaignPromises = Array.from({ length: Number(count) }, (_, i) =>
      factory.read.campaigns([BigInt(i + 1)])
    );

    return await Promise.all(campaignPromises);
  },

  // Campaign reads
  async getCampaignContributions(campaignAddress: `0x${string}`) {
    const campaign = getCampaign(campaignAddress);
    return await campaign.read.contributorCount();
  },

  async getUserContribution(campaignAddress: `0x${string}`, userAddress: `0x${string}`) {
    const campaign = getCampaign(campaignAddress);
    return await campaign.read.contributions([userAddress]);
  },

  async getRefundAmount(campaignAddress: `0x${string}`, userAddress: `0x${string}`) {
    const campaign = getCampaign(campaignAddress);
    return await campaign.read.calculateRefundBonus([userAddress]);
  },

  // Intent reads
  async getUserIntents(userAddress: `0x${string}`) {
    const intentManager = getConditionalIntentManager();
    // Note: This would need to be implemented in the contract if not available
    // For now, we'll need to listen to events or track intent IDs
    try {
      return await intentManager.read.getUserIntents([userAddress]);
    } catch {
      // Fallback to empty array if function doesn't exist
      return [];
    }
  },

  async getIntentData(intentId: bigint) {
    const intentManager = getConditionalIntentManager();
    return await intentManager.read.intents([intentId]);
  },
};

// Utility functions
export const calculateBonusPool = (fundingGoal: bigint, bonusRate: bigint, bonusType: number) => {
  switch (bonusType) {
    case 0: // Fixed
      return bonusRate; // bonusRate is the fixed amount
    case 1: // Proportional
      return (fundingGoal * bonusRate) / 10000n; // bonusRate is in basis points
    case 2: // Early Bird
      return (fundingGoal * bonusRate) / 20000n; // Assume 50% of proportional
    case 3: // Tiered
      return (fundingGoal * bonusRate) / 15000n; // Assume 67% of proportional
    default:
      return 0n;
  }
};

export const formatBonusType = (bonusType: number): string => {
  switch (bonusType) {
    case 0: return 'Fixed';
    case 1: return 'Proportional';
    case 2: return 'Early Bird';
    case 3: return 'Tiered';
    default: return 'Unknown';
  }
};

export const formatBonusRate = (bonusType: number, bonusRate: bigint): string => {
  switch (bonusType) {
    case 0: // Fixed
      return `${Number(bonusRate) / 1e18} ETH`;
    case 1: // Proportional
    case 2: // Early Bird
    case 3: // Tiered
      return `${Number(bonusRate) / 100}%`;
    default:
      return 'Unknown';
  }
};
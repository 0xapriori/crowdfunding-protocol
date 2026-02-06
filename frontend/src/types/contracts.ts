// Contract data types
export interface CampaignData {
  id: bigint;
  creator: `0x${string}`;
  metadataURI: string;
  fundingGoal: bigint;
  raisedAmount: bigint;
  deadline: bigint;
  bonusType: number;
  bonusRate: bigint;
  minContribution: bigint;
  maxContribution: bigint;
  isActive: boolean;
  campaignContract: `0x${string}`;
  // Computed fields
  metadata?: CampaignMetadata;
  progressPercent?: number;
  timeRemaining?: number;
  successProbability?: number;
}

export interface CampaignMetadata {
  title: string;
  description: string;
  category: string;
  images?: string[];
  website?: string;
  social?: {
    twitter?: string;
    discord?: string;
    telegram?: string;
  };
  rewards?: RewardTier[];
  creator?: {
    name?: string;
    bio?: string;
    experience?: string;
  };
}

export interface RewardTier {
  id: number;
  title: string;
  description: string;
  minimumContribution: bigint;
  maxBackers?: number;
  estimatedDelivery?: string;
}

export interface ContributionData {
  campaignId: bigint;
  backer: `0x${string}`;
  amount: bigint;
  timestamp: bigint;
  rewardTier: bigint;
}

export interface ConditionalIntent {
  id: bigint;
  creator: `0x${string}`;
  intentType: number;
  targetAddress: `0x${string}`;
  threshold: bigint;
  contributionAmount: bigint;
  campaignId: bigint;
  isActive: boolean;
}

// Enum types
export enum BonusType {
  Fixed = 0,
  Proportional = 1,
  EarlyBird = 2,
  Tiered = 3,
}

export enum IntentType {
  Identity = 0,
  Threshold = 1,
  Category = 2,
  Bonus = 3,
}

// Form data types
export interface CreateCampaignParams {
  title: string;
  description: string;
  category: string;
  fundingGoal: bigint;
  deadline: bigint;
  bonusType: BonusType;
  bonusRate: bigint;
  minContribution: bigint;
  maxContribution: bigint;
  autoContribution: bigint;
  images?: File[];
  rewards?: Omit<RewardTier, 'id'>[];
  website?: string;
  social?: {
    twitter?: string;
    discord?: string;
    telegram?: string;
  };
}

export interface ContributeParams {
  campaignId: bigint;
  amount: bigint;
  rewardTier?: bigint;
}

export interface CreateIntentParams {
  intentType: IntentType;
  targetAddress?: `0x${string}`;
  threshold: bigint;
  contributionAmount: bigint;
  campaignId?: bigint;
}

// API response types
export interface ApiResponse<T> {
  data: T;
  success: boolean;
  error?: string;
}

export interface CampaignStats {
  totalCampaigns: number;
  totalRaised: bigint;
  successfulCampaigns: number;
  activeCampaigns: number;
  successRate: number;
  averageBonusRate: number;
}

export interface UserPortfolio {
  totalInvested: bigint;
  activeContributions: number;
  successfulCampaigns: number;
  failedCampaigns: number;
  totalReturns: bigint;
  roi: number;
  claimableRefunds: bigint;
}

// Event types
export interface ContractEvent {
  type: string;
  data: any;
  blockNumber: bigint;
  timestamp: number;
}
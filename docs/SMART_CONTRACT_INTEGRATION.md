# 🔗 Smart Contract Integration Patterns

## Overview
This document defines the integration patterns, ABI specifications, and frontend interaction strategies for the Dominant Assurance Crowdfunding Protocol smart contracts deployed on Sepolia testnet.

---

## 📋 Contract Addresses & Configuration

### Deployed Contracts (Sepolia Testnet)
```typescript
export const CONTRACT_ADDRESSES = {
  CrowdfundFactory: "0x79770c0d3163aF281593633d826ef58f78AB0313",
  ConditionalIntentManager: "0xe839b61d3158a6109611C2Afb6463D2dCE6C6Eeb",
} as const;

export const NETWORK_CONFIG = {
  chainId: 11155111,
  name: "Sepolia",
  rpcUrl: "https://eth-sepolia.g.alchemy.com/v2/...",
  blockExplorer: "https://sepolia.etherscan.io",
  faucet: "https://sepoliafaucet.com",
} as const;
```

### Contract ABIs
Store ABIs in separate files for maintainability:
```typescript
// src/contracts/abis/CrowdfundFactory.ts
export const CrowdfundFactoryABI = [
  // Full ABI exported from compilation artifacts
] as const;

// src/contracts/abis/Campaign.ts  
export const CampaignABI = [
  // Campaign contract ABI
] as const;

// src/contracts/abis/ConditionalIntentManager.ts
export const ConditionalIntentManagerABI = [
  // Intent manager ABI
] as const;
```

---

## 🏗️ Contract Architecture Integration

### 1. Contract Instance Management

```typescript
// src/contracts/instances.ts
import { getContract } from 'viem';
import { publicClient, walletClient } from '@/lib/viem';
import { CONTRACT_ADDRESSES } from './config';
import { CrowdfundFactoryABI, CampaignABI, ConditionalIntentManagerABI } from './abis';

export const getCrowdfundFactory = () => {
  return getContract({
    address: CONTRACT_ADDRESSES.CrowdfundFactory,
    abi: CrowdfundFactoryABI,
    client: { public: publicClient, wallet: walletClient },
  });
};

export const getCampaign = (campaignAddress: `0x${string}`) => {
  return getContract({
    address: campaignAddress,
    abi: CampaignABI,
    client: { public: publicClient, wallet: walletClient },
  });
};

export const getConditionalIntentManager = () => {
  return getContract({
    address: CONTRACT_ADDRESSES.ConditionalIntentManager,
    abi: ConditionalIntentManagerABI,
    client: { public: publicClient, wallet: walletClient },
  });
};
```

### 2. Type-Safe Contract Interactions

```typescript
// src/types/contracts.ts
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
}

export interface ContributionData {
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
  isActive: boolean;
}

export type BonusType = "Fixed" | "Proportional" | "EarlyBird" | "Tiered";
export type IntentType = "Identity" | "Threshold" | "Category" | "Bonus";
```

---

## 📖 Core Integration Patterns

### 1. Campaign Discovery & Management

#### Get All Campaigns
```typescript
// src/hooks/useCampaigns.ts
export const useCampaigns = () => {
  const [campaigns, setCampaigns] = useState<CampaignData[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchCampaigns = async () => {
    try {
      const factory = getCrowdfundFactory();
      
      // Get total number of campaigns
      const campaignCount = await factory.read.campaignCounter();
      
      // Fetch all campaigns in parallel
      const campaignPromises = Array.from({ length: Number(campaignCount) }, (_, i) => 
        factory.read.campaigns([BigInt(i + 1)])
      );
      
      const campaignData = await Promise.all(campaignPromises);
      
      // Filter active campaigns and add metadata
      const activeCampaigns = await Promise.all(
        campaignData
          .filter(campaign => campaign.isActive)
          .map(async (campaign) => {
            const metadata = await fetchIPFSMetadata(campaign.metadataURI);
            return {
              ...campaign,
              metadata,
            };
          })
      );
      
      setCampaigns(activeCampaigns);
    } catch (error) {
      console.error('Failed to fetch campaigns:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCampaigns();
  }, []);

  return { campaigns, loading, refetch: fetchCampaigns };
};
```

#### Create New Campaign
```typescript
// src/hooks/useCreateCampaign.ts
export const useCreateCampaign = () => {
  const { writeContract, isPending, isSuccess, error } = useWriteContract();

  const createCampaign = async (params: CreateCampaignParams) => {
    try {
      // 1. Upload metadata to IPFS
      const metadataURI = await uploadToIPFS({
        title: params.title,
        description: params.description,
        category: params.category,
        images: params.images,
        rewards: params.rewards,
        creator: params.creator,
      });

      // 2. Calculate required bonus pool
      const bonusPoolSize = calculateBonusPool(params);

      // 3. Create campaign transaction
      await writeContract({
        address: CONTRACT_ADDRESSES.CrowdfundFactory,
        abi: CrowdfundFactoryABI,
        functionName: 'createCampaign',
        args: [
          metadataURI,
          params.fundingGoal,
          params.deadline,
          params.bonusType,
          params.bonusRate,
          params.minContribution,
          params.maxContribution,
          params.autoContribution,
        ],
        value: bonusPoolSize + params.autoContribution,
      });
    } catch (err) {
      console.error('Campaign creation failed:', err);
      throw err;
    }
  };

  return { createCampaign, isPending, isSuccess, error };
};
```

### 2. Campaign Contribution Flow

#### Contribute to Campaign
```typescript
// src/hooks/useContribute.ts
export const useContribute = () => {
  const { writeContract, isPending } = useWriteContract();

  const contribute = async (
    campaignId: bigint,
    amount: bigint,
    rewardTier: bigint = 0n
  ) => {
    try {
      // 1. Get campaign contract address
      const factory = getCrowdfundFactory();
      const campaignData = await factory.read.campaigns([campaignId]);
      
      // 2. Contribute to campaign
      await writeContract({
        address: campaignData.campaignContract,
        abi: CampaignABI,
        functionName: 'contribute',
        args: [rewardTier],
        value: amount,
      });
    } catch (error) {
      console.error('Contribution failed:', error);
      throw error;
    }
  };

  return { contribute, isPending };
};
```

#### Check Contribution Eligibility
```typescript
// src/hooks/useContributionCheck.ts
export const useContributionCheck = (campaignId: bigint, userAddress: `0x${string}`) => {
  const [canContribute, setCanContribute] = useState<boolean | null>(null);
  const [reason, setReason] = useState<string>('');

  const checkEligibility = async () => {
    try {
      const factory = getCrowdfundFactory();
      const campaignData = await factory.read.campaigns([campaignId]);
      const campaign = getCampaign(campaignData.campaignContract);
      
      // Check if already contributed
      const hasContributed = await campaign.read.contributions([userAddress]);
      if (hasContributed.amount > 0n) {
        setCanContribute(false);
        setReason('Already contributed to this campaign');
        return;
      }
      
      // Check if campaign is active
      if (!campaignData.isActive) {
        setCanContribute(false);
        setReason('Campaign is not active');
        return;
      }
      
      // Check if deadline passed
      const now = BigInt(Math.floor(Date.now() / 1000));
      if (now > campaignData.deadline) {
        setCanContribute(false);
        setReason('Campaign has ended');
        return;
      }
      
      setCanContribute(true);
      setReason('');
    } catch (error) {
      console.error('Eligibility check failed:', error);
      setCanContribute(false);
      setReason('Failed to check eligibility');
    }
  };

  useEffect(() => {
    if (campaignId && userAddress) {
      checkEligibility();
    }
  }, [campaignId, userAddress]);

  return { canContribute, reason, recheck: checkEligibility };
};
```

### 3. Campaign Settlement & Rewards

#### Settle Campaign
```typescript
// src/hooks/useSettleCampaign.ts
export const useSettleCampaign = () => {
  const { writeContract, isPending } = useWriteContract();

  const settleCampaign = async (campaignId: bigint) => {
    try {
      const factory = getCrowdfundFactory();
      const campaignData = await factory.read.campaigns([campaignId]);
      const campaign = getCampaign(campaignData.campaignContract);
      
      // Settle the campaign
      await writeContract({
        address: campaignData.campaignContract,
        abi: CampaignABI,
        functionName: 'settle',
        args: [],
      });
    } catch (error) {
      console.error('Campaign settlement failed:', error);
      throw error;
    }
  };

  return { settleCampaign, isPending };
};
```

#### Claim Rewards or Refunds
```typescript
// src/hooks/useClaim.ts
export const useClaim = () => {
  const { writeContract, isPending } = useWriteContract();

  const claimRefund = async (campaignAddress: `0x${string}`) => {
    try {
      await writeContract({
        address: campaignAddress,
        abi: CampaignABI,
        functionName: 'claimRefund',
        args: [],
      });
    } catch (error) {
      console.error('Refund claim failed:', error);
      throw error;
    }
  };

  const checkRefundAmount = async (
    campaignAddress: `0x${string}`,
    userAddress: `0x${string}`
  ) => {
    try {
      const campaign = getCampaign(campaignAddress);
      const [refund, bonus] = await campaign.read.calculateRefundBonus([userAddress]);
      return { refund, bonus, total: refund + bonus };
    } catch (error) {
      console.error('Failed to check refund amount:', error);
      return null;
    }
  };

  return { claimRefund, checkRefundAmount, isPending };
};
```

### 4. Conditional Intent Management

#### Create Conditional Intent
```typescript
// src/hooks/useConditionalIntents.ts
export const useConditionalIntents = () => {
  const { writeContract, isPending } = useWriteContract();

  const createIdentityIntent = async (params: IdentityIntentParams) => {
    try {
      await writeContract({
        address: CONTRACT_ADDRESSES.ConditionalIntentManager,
        abi: ConditionalIntentManagerABI,
        functionName: 'createIdentityIntent',
        args: [
          params.targetAddress,
          params.threshold,
          params.campaignId || 0n,
        ],
        value: params.contributionAmount,
      });
    } catch (error) {
      console.error('Intent creation failed:', error);
      throw error;
    }
  };

  const createThresholdIntent = async (params: ThresholdIntentParams) => {
    try {
      await writeContract({
        address: CONTRACT_ADDRESSES.ConditionalIntentManager,
        abi: ConditionalIntentManagerABI,
        functionName: 'createThresholdIntent',
        args: [
          params.campaignId,
          params.threshold,
        ],
        value: params.contributionAmount,
      });
    } catch (error) {
      console.error('Threshold intent creation failed:', error);
      throw error;
    }
  };

  return { createIdentityIntent, createThresholdIntent, isPending };
};
```

#### Monitor Intent Execution
```typescript
// src/hooks/useIntentMonitoring.ts
export const useIntentMonitoring = (userAddress: `0x${string}`) => {
  const [intents, setIntents] = useState<ConditionalIntent[]>([]);

  const fetchUserIntents = async () => {
    try {
      const intentManager = getConditionalIntentManager();
      
      // Get intent count for user (would need to add this function to contract)
      const intentIds = await intentManager.read.getUserIntents([userAddress]);
      
      // Fetch each intent details
      const intentPromises = intentIds.map(id => 
        intentManager.read.intents([id])
      );
      
      const intentData = await Promise.all(intentPromises);
      setIntents(intentData);
    } catch (error) {
      console.error('Failed to fetch intents:', error);
    }
  };

  useEffect(() => {
    if (userAddress) {
      fetchUserIntents();
    }
  }, [userAddress]);

  return { intents, refetch: fetchUserIntents };
};
```

---

## 📡 Event Listening & Real-Time Updates

### 1. Event Listener Setup

```typescript
// src/hooks/useContractEvents.ts
export const useContractEvents = () => {
  const [events, setEvents] = useState<any[]>([]);

  useEffect(() => {
    const factory = getCrowdfundFactory();
    
    // Listen for new campaigns
    const unsubscribeCampaignCreated = factory.watchEvent.CampaignCreated(
      {},
      {
        onLogs: (logs) => {
          logs.forEach((log) => {
            console.log('New campaign created:', log.args);
            // Update UI state
          });
        },
      }
    );

    // Listen for contributions
    const unsubscribeContribution = publicClient.watchContractEvent({
      address: CONTRACT_ADDRESSES.CrowdfundFactory,
      abi: CrowdfundFactoryABI,
      eventName: 'Contribution',
      onLogs: (logs) => {
        logs.forEach((log) => {
          console.log('New contribution:', log.args);
          // Update campaign progress in UI
        });
      },
    });

    return () => {
      unsubscribeCampaignCreated();
      unsubscribeContribution();
    };
  }, []);

  return { events };
};
```

### 2. Campaign Progress Tracking

```typescript
// src/hooks/useCampaignProgress.ts
export const useCampaignProgress = (campaignId: bigint) => {
  const [progress, setProgress] = useState({
    raisedAmount: 0n,
    contributorCount: 0,
    percentFunded: 0,
    timeRemaining: 0,
  });

  const updateProgress = async () => {
    try {
      const factory = getCrowdfundFactory();
      const campaignData = await factory.read.campaigns([campaignId]);
      const campaign = getCampaign(campaignData.campaignContract);
      
      // Get current progress
      const contributorCount = await campaign.read.contributorCount();
      const percentFunded = Number(
        (campaignData.raisedAmount * 100n) / campaignData.fundingGoal
      );
      const timeRemaining = Number(campaignData.deadline) - Math.floor(Date.now() / 1000);
      
      setProgress({
        raisedAmount: campaignData.raisedAmount,
        contributorCount: Number(contributorCount),
        percentFunded,
        timeRemaining: Math.max(0, timeRemaining),
      });
    } catch (error) {
      console.error('Failed to update progress:', error);
    }
  };

  useEffect(() => {
    updateProgress();
    const interval = setInterval(updateProgress, 30000); // Update every 30s
    return () => clearInterval(interval);
  }, [campaignId]);

  return progress;
};
```

---

## 🔄 Error Handling & Retry Logic

### 1. Transaction Error Handling

```typescript
// src/hooks/useTransactionHandler.ts
export const useTransactionHandler = () => {
  const handleTransactionError = (error: any): string => {
    if (error.message.includes('User denied transaction')) {
      return 'Transaction was cancelled by user';
    }
    
    if (error.message.includes('insufficient funds')) {
      return 'Insufficient ETH balance for transaction';
    }
    
    if (error.message.includes('Campaign already ended')) {
      return 'This campaign has already ended';
    }
    
    if (error.message.includes('Already contributed')) {
      return 'You have already contributed to this campaign';
    }
    
    if (error.message.includes('Contribution too low')) {
      return 'Contribution amount is below the minimum required';
    }
    
    if (error.message.includes('Contribution too high')) {
      return 'Contribution amount exceeds the maximum allowed';
    }
    
    // Generic fallback
    return 'Transaction failed. Please try again.';
  };

  return { handleTransactionError };
};
```

### 2. Retry Logic for Failed Reads

```typescript
// src/utils/contractUtils.ts
export const withRetry = async <T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  delay: number = 1000
): Promise<T> => {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error) {
      if (i === maxRetries - 1) throw error;
      await new Promise(resolve => setTimeout(resolve, delay * Math.pow(2, i)));
    }
  }
  throw new Error('Max retries exceeded');
};
```

---

## 💾 IPFS Integration

### 1. Metadata Upload

```typescript
// src/services/ipfs.ts
export const uploadToIPFS = async (metadata: CampaignMetadata): Promise<string> => {
  try {
    // Using Pinata for IPFS uploads
    const response = await fetch('/api/pinata/upload', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(metadata),
    });
    
    const { ipfsHash } = await response.json();
    return `ipfs://${ipfsHash}`;
  } catch (error) {
    console.error('IPFS upload failed:', error);
    throw new Error('Failed to upload metadata to IPFS');
  }
};

export const fetchIPFSMetadata = async (uri: string): Promise<CampaignMetadata> => {
  try {
    const ipfsHash = uri.replace('ipfs://', '');
    const response = await fetch(`https://gateway.pinata.cloud/ipfs/${ipfsHash}`);
    return await response.json();
  } catch (error) {
    console.error('IPFS fetch failed:', error);
    throw new Error('Failed to fetch metadata from IPFS');
  }
};
```

### 2. Image Upload for Campaigns

```typescript
// src/hooks/useImageUpload.ts
export const useImageUpload = () => {
  const [uploading, setUploading] = useState(false);

  const uploadImage = async (file: File): Promise<string> => {
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      const response = await fetch('/api/pinata/upload-image', {
        method: 'POST',
        body: formData,
      });
      
      const { ipfsHash } = await response.json();
      return `https://gateway.pinata.cloud/ipfs/${ipfsHash}`;
    } catch (error) {
      console.error('Image upload failed:', error);
      throw new Error('Failed to upload image');
    } finally {
      setUploading(false);
    }
  };

  return { uploadImage, uploading };
};
```

---

## 📊 Analytics & Monitoring

### 1. Campaign Analytics

```typescript
// src/hooks/useCampaignAnalytics.ts
export const useCampaignAnalytics = () => {
  const getAnalytics = async () => {
    try {
      const factory = getCrowdfundFactory();
      const campaignCount = await factory.read.campaignCounter();
      
      let totalRaised = 0n;
      let successfulCampaigns = 0;
      let activeCampaigns = 0;
      
      // Aggregate data from all campaigns
      for (let i = 1n; i <= campaignCount; i++) {
        const campaignData = await factory.read.campaigns([i]);
        totalRaised += campaignData.raisedAmount;
        
        if (campaignData.isActive) {
          activeCampaigns++;
        } else if (campaignData.raisedAmount >= campaignData.fundingGoal) {
          successfulCampaigns++;
        }
      }
      
      const successRate = Number(campaignCount) > 0 
        ? (successfulCampaigns / Number(campaignCount)) * 100 
        : 0;
      
      return {
        totalCampaigns: Number(campaignCount),
        totalRaised,
        successfulCampaigns,
        activeCampaigns,
        successRate,
      };
    } catch (error) {
      console.error('Analytics fetch failed:', error);
      return null;
    }
  };

  return { getAnalytics };
};
```

### 2. User Portfolio Tracking

```typescript
// src/hooks/useUserPortfolio.ts
export const useUserPortfolio = (userAddress: `0x${string}`) => {
  const [portfolio, setPortfolio] = useState({
    totalInvested: 0n,
    activeContributions: 0,
    successfulCampaigns: 0,
    failedCampaigns: 0,
    totalReturns: 0n,
    roi: 0,
  });

  const calculatePortfolio = async () => {
    try {
      const factory = getCrowdfundFactory();
      const campaignCount = await factory.read.campaignCounter();
      
      let totalInvested = 0n;
      let totalReturns = 0n;
      let activeContributions = 0;
      let successfulCampaigns = 0;
      let failedCampaigns = 0;
      
      // Check user's involvement in each campaign
      for (let i = 1n; i <= campaignCount; i++) {
        const campaignData = await factory.read.campaigns([i]);
        const campaign = getCampaign(campaignData.campaignContract);
        const contribution = await campaign.read.contributions([userAddress]);
        
        if (contribution.amount > 0n) {
          totalInvested += contribution.amount;
          
          if (campaignData.isActive) {
            activeContributions++;
          } else {
            // Campaign ended - check if successful
            if (campaignData.raisedAmount >= campaignData.fundingGoal) {
              successfulCampaigns++;
              // Assuming rewards were worth at least the contribution
              totalReturns += contribution.amount;
            } else {
              failedCampaigns++;
              // Get refund + bonus
              const [refund, bonus] = await campaign.read.calculateRefundBonus([userAddress]);
              totalReturns += refund + bonus;
            }
          }
        }
      }
      
      const roi = totalInvested > 0n 
        ? Number(((totalReturns - totalInvested) * 10000n) / totalInvested) / 100
        : 0;
      
      setPortfolio({
        totalInvested,
        activeContributions,
        successfulCampaigns,
        failedCampaigns,
        totalReturns,
        roi,
      });
    } catch (error) {
      console.error('Portfolio calculation failed:', error);
    }
  };

  useEffect(() => {
    if (userAddress) {
      calculatePortfolio();
    }
  }, [userAddress]);

  return { portfolio, refetch: calculatePortfolio };
};
```

---

## 🔐 Security Considerations

### 1. Input Validation

```typescript
// src/utils/validation.ts
export const validateCampaignParams = (params: CreateCampaignParams): string[] => {
  const errors: string[] = [];
  
  if (!params.title.trim()) {
    errors.push('Campaign title is required');
  }
  
  if (params.fundingGoal <= 0n) {
    errors.push('Funding goal must be greater than 0');
  }
  
  if (params.deadline <= BigInt(Math.floor(Date.now() / 1000))) {
    errors.push('Deadline must be in the future');
  }
  
  if (params.bonusRate < 0n || params.bonusRate > 10000n) {
    errors.push('Bonus rate must be between 0% and 100%');
  }
  
  if (params.minContribution <= 0n) {
    errors.push('Minimum contribution must be greater than 0');
  }
  
  if (params.maxContribution > 0n && params.maxContribution < params.minContribution) {
    errors.push('Maximum contribution must be greater than minimum');
  }
  
  return errors;
};
```

### 2. Safe Amount Handling

```typescript
// src/utils/amounts.ts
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
```

---

## 🚀 Performance Optimizations

### 1. Caching Strategy

```typescript
// src/utils/cache.ts
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

interface CacheItem<T> {
  data: T;
  timestamp: number;
}

class ContractCache {
  private cache = new Map<string, CacheItem<any>>();

  set<T>(key: string, data: T): void {
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
    });
  }

  get<T>(key: string): T | null {
    const item = this.cache.get(key);
    if (!item) return null;
    
    if (Date.now() - item.timestamp > CACHE_TTL) {
      this.cache.delete(key);
      return null;
    }
    
    return item.data as T;
  }

  clear(): void {
    this.cache.clear();
  }
}

export const contractCache = new ContractCache();
```

### 2. Batch Reading

```typescript
// src/utils/batchReader.ts
export const batchReadCampaigns = async (campaignIds: bigint[]): Promise<CampaignData[]> => {
  const factory = getCrowdfundFactory();
  
  // Create multicall to read all campaigns at once
  const calls = campaignIds.map(id => ({
    ...factory,
    functionName: 'campaigns',
    args: [id],
  }));
  
  try {
    const results = await publicClient.multicall({ contracts: calls });
    return results.map((result, index) => ({
      ...result.result as CampaignData,
      id: campaignIds[index],
    }));
  } catch (error) {
    console.error('Batch read failed:', error);
    throw new Error('Failed to fetch campaign data');
  }
};
```

This comprehensive integration specification provides all the patterns and utilities needed for robust frontend interaction with the smart contracts, ensuring type safety, error handling, and optimal performance.
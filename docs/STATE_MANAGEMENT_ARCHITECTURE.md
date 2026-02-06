# 🏗️ State Management & Data Architecture

## Overview
This document defines the comprehensive state management architecture for the Dominant Assurance Crowdfunding platform, including global state patterns, data flow, caching strategies, and real-time updates.

---

## 🎯 Architecture Overview

### Core Principles
1. **Predictable State Flow**: Unidirectional data flow with clear action patterns
2. **Performance First**: Optimistic updates with strategic caching
3. **Real-Time Sync**: Live updates for campaigns and user portfolio
4. **Offline Resilience**: Graceful degradation when network unavailable
5. **Type Safety**: Full TypeScript integration with runtime validation

### Technology Stack
- **State Management**: Zustand + React Query (TanStack Query)
- **Web3 State**: Wagmi + Viem for blockchain interactions
- **Persistence**: LocalStorage + IndexedDB for offline support
- **Real-Time**: WebSocket + Contract event listeners
- **Validation**: Zod for runtime type checking

---

## 📊 State Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                    APPLICATION STATE                        │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐         │
│  │   Web3      │  │  Campaign   │  │    User     │         │
│  │   State     │  │   State     │  │   State     │         │
│  │  (Wagmi)    │  │ (Zustand)   │  │ (Zustand)   │         │
│  └─────────────┘  └─────────────┘  └─────────────┘         │
│                                                             │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐         │
│  │   Cache     │  │ Real-Time   │  │  Offline    │         │
│  │ (TanStack)  │  │  Events     │  │   Cache     │         │
│  │   Query     │  │(WebSocket)  │  │(IndexedDB)  │         │
│  └─────────────┘  └─────────────┘  └─────────────┘         │
└─────────────────────────────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────┐
│                  SMART CONTRACTS                            │
│  CrowdfundFactory | Campaign | ConditionalIntentManager    │
└─────────────────────────────────────────────────────────────┘
```

---

## 🗃️ Core State Stores

### 1. Campaign State Store

```typescript
// src/stores/campaignStore.ts
import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';

interface CampaignState {
  // Core Data
  campaigns: Map<string, CampaignData>;
  selectedCampaign: string | null;
  
  // UI State
  loading: {
    campaigns: boolean;
    creating: boolean;
    contributing: boolean;
  };
  
  // Filters & Search
  filters: {
    category: string;
    bonusRate: { min: number; max: number };
    fundingStatus: 'all' | 'active' | 'funded' | 'failed';
    timeRemaining: 'all' | 'ending-soon' | 'just-started';
    sortBy: 'recent' | 'popular' | 'ending' | 'bonus-rate';
  };
  
  searchQuery: string;
  
  // Actions
  setCampaigns: (campaigns: CampaignData[]) => void;
  addCampaign: (campaign: CampaignData) => void;
  updateCampaign: (id: string, updates: Partial<CampaignData>) => void;
  selectCampaign: (id: string) => void;
  setLoading: (type: keyof CampaignState['loading'], loading: boolean) => void;
  updateFilters: (filters: Partial<CampaignState['filters']>) => void;
  setSearchQuery: (query: string) => void;
  
  // Computed
  filteredCampaigns: CampaignData[];
  activeCampaigns: CampaignData[];
  userCampaigns: (address: string) => CampaignData[];
}

export const useCampaignStore = create<CampaignState>()(
  devtools(
    persist(
      immer((set, get) => ({
        // Initial state
        campaigns: new Map(),
        selectedCampaign: null,
        loading: {
          campaigns: false,
          creating: false,
          contributing: false,
        },
        filters: {
          category: 'all',
          bonusRate: { min: 0, max: 100 },
          fundingStatus: 'all',
          timeRemaining: 'all',
          sortBy: 'recent',
        },
        searchQuery: '',
        
        // Actions
        setCampaigns: (campaigns) => set((state) => {
          state.campaigns.clear();
          campaigns.forEach(campaign => {
            state.campaigns.set(campaign.id.toString(), campaign);
          });
        }),
        
        addCampaign: (campaign) => set((state) => {
          state.campaigns.set(campaign.id.toString(), campaign);
        }),
        
        updateCampaign: (id, updates) => set((state) => {
          const existing = state.campaigns.get(id);
          if (existing) {
            state.campaigns.set(id, { ...existing, ...updates });
          }
        }),
        
        selectCampaign: (id) => set((state) => {
          state.selectedCampaign = id;
        }),
        
        setLoading: (type, loading) => set((state) => {
          state.loading[type] = loading;
        }),
        
        updateFilters: (filters) => set((state) => {
          Object.assign(state.filters, filters);
        }),
        
        setSearchQuery: (query) => set((state) => {
          state.searchQuery = query;
        }),
        
        // Computed getters
        get filteredCampaigns() {
          const state = get();
          const campaigns = Array.from(state.campaigns.values());
          
          return campaigns
            .filter(campaign => {
              // Search filter
              if (state.searchQuery) {
                const query = state.searchQuery.toLowerCase();
                const matchesTitle = campaign.metadata?.title?.toLowerCase().includes(query);
                const matchesCreator = campaign.creator.toLowerCase().includes(query);
                const matchesCategory = campaign.metadata?.category?.toLowerCase().includes(query);
                if (!matchesTitle && !matchesCreator && !matchesCategory) {
                  return false;
                }
              }
              
              // Category filter
              if (state.filters.category !== 'all' && 
                  campaign.metadata?.category !== state.filters.category) {
                return false;
              }
              
              // Bonus rate filter
              const bonusRate = Number(campaign.bonusRate) / 100;
              if (bonusRate < state.filters.bonusRate.min || 
                  bonusRate > state.filters.bonusRate.max) {
                return false;
              }
              
              // Funding status filter
              const percentFunded = Number(campaign.raisedAmount * 100n / campaign.fundingGoal);
              const now = Math.floor(Date.now() / 1000);
              const isActive = campaign.isActive && Number(campaign.deadline) > now;
              const isSuccessful = percentFunded >= 100;
              const isFailed = !isActive && !isSuccessful;
              
              switch (state.filters.fundingStatus) {
                case 'active': return isActive;
                case 'funded': return isSuccessful;
                case 'failed': return isFailed;
                default: return true;
              }
            })
            .sort((a, b) => {
              switch (state.filters.sortBy) {
                case 'recent':
                  return Number(b.id) - Number(a.id);
                case 'popular':
                  return Number(b.raisedAmount) - Number(a.raisedAmount);
                case 'ending':
                  return Number(a.deadline) - Number(b.deadline);
                case 'bonus-rate':
                  return Number(b.bonusRate) - Number(a.bonusRate);
                default:
                  return 0;
              }
            });
        },
        
        get activeCampaigns() {
          const campaigns = Array.from(get().campaigns.values());
          const now = Math.floor(Date.now() / 1000);
          return campaigns.filter(campaign => 
            campaign.isActive && Number(campaign.deadline) > now
          );
        },
        
        userCampaigns: (address) => {
          const campaigns = Array.from(get().campaigns.values());
          return campaigns.filter(campaign => 
            campaign.creator.toLowerCase() === address.toLowerCase()
          );
        },
      })),
      {
        name: 'campaign-store',
        partialize: (state) => ({
          campaigns: Array.from(state.campaigns.entries()),
          filters: state.filters,
        }),
      }
    ),
    { name: 'CampaignStore' }
  )
);
```

### 2. User State Store

```typescript
// src/stores/userStore.ts
interface UserState {
  // Profile
  address: `0x${string}` | null;
  ensName: string | null;
  avatar: string | null;
  
  // Portfolio
  portfolio: {
    totalInvested: bigint;
    activeContributions: number;
    successfulCampaigns: number;
    failedCampaigns: number;
    totalReturns: bigint;
    roi: number;
    claimableRefunds: bigint;
  };
  
  // Contributions
  contributions: Map<string, ContributionData>;
  
  // Conditional Intents
  intents: Map<string, ConditionalIntent>;
  
  // Preferences
  preferences: {
    notifications: boolean;
    autoClaimRefunds: boolean;
    defaultContributionAmount: string;
    favoriteCategories: string[];
  };
  
  // UI State
  showOnboarding: boolean;
  lastVisit: number;
  
  // Actions
  setAddress: (address: `0x${string}` | null) => void;
  updatePortfolio: (portfolio: Partial<UserState['portfolio']>) => void;
  addContribution: (contribution: ContributionData) => void;
  updateContribution: (id: string, updates: Partial<ContributionData>) => void;
  addIntent: (intent: ConditionalIntent) => void;
  removeIntent: (id: string) => void;
  updatePreferences: (preferences: Partial<UserState['preferences']>) => void;
  completeOnboarding: () => void;
}

export const useUserStore = create<UserState>()(
  devtools(
    persist(
      immer((set, get) => ({
        // Initial state
        address: null,
        ensName: null,
        avatar: null,
        portfolio: {
          totalInvested: 0n,
          activeContributions: 0,
          successfulCampaigns: 0,
          failedCampaigns: 0,
          totalReturns: 0n,
          roi: 0,
          claimableRefunds: 0n,
        },
        contributions: new Map(),
        intents: new Map(),
        preferences: {
          notifications: true,
          autoClaimRefunds: false,
          defaultContributionAmount: '0.1',
          favoriteCategories: [],
        },
        showOnboarding: true,
        lastVisit: Date.now(),
        
        // Actions
        setAddress: (address) => set((state) => {
          state.address = address;
          state.lastVisit = Date.now();
        }),
        
        updatePortfolio: (portfolio) => set((state) => {
          Object.assign(state.portfolio, portfolio);
        }),
        
        addContribution: (contribution) => set((state) => {
          state.contributions.set(
            `${contribution.campaignId}-${contribution.backer}`,
            contribution
          );
        }),
        
        updateContribution: (id, updates) => set((state) => {
          const existing = state.contributions.get(id);
          if (existing) {
            state.contributions.set(id, { ...existing, ...updates });
          }
        }),
        
        addIntent: (intent) => set((state) => {
          state.intents.set(intent.id.toString(), intent);
        }),
        
        removeIntent: (id) => set((state) => {
          state.intents.delete(id);
        }),
        
        updatePreferences: (preferences) => set((state) => {
          Object.assign(state.preferences, preferences);
        }),
        
        completeOnboarding: () => set((state) => {
          state.showOnboarding = false;
        }),
      })),
      {
        name: 'user-store',
        partialize: (state) => ({
          preferences: state.preferences,
          showOnboarding: state.showOnboarding,
          lastVisit: state.lastVisit,
        }),
      }
    ),
    { name: 'UserStore' }
  )
);
```

### 3. Application State Store

```typescript
// src/stores/appStore.ts
interface AppState {
  // Network & Connection
  isConnected: boolean;
  networkId: number;
  blockNumber: bigint;
  
  // UI State
  theme: 'light' | 'dark';
  sidebarOpen: boolean;
  modals: {
    walletConnect: boolean;
    createCampaign: boolean;
    contribute: boolean;
    createIntent: boolean;
  };
  
  // Notifications
  notifications: Array<{
    id: string;
    type: 'success' | 'error' | 'warning' | 'info';
    title: string;
    message: string;
    timestamp: number;
    read: boolean;
  }>;
  
  // Loading States
  globalLoading: boolean;
  
  // Real-time updates
  lastSync: number;
  eventBuffer: ContractEvent[];
  
  // Actions
  setConnectionStatus: (isConnected: boolean) => void;
  setNetworkId: (networkId: number) => void;
  updateBlockNumber: (blockNumber: bigint) => void;
  setTheme: (theme: 'light' | 'dark') => void;
  toggleSidebar: () => void;
  openModal: (modal: keyof AppState['modals']) => void;
  closeModal: (modal: keyof AppState['modals']) => void;
  addNotification: (notification: Omit<AppState['notifications'][0], 'id' | 'timestamp'>) => void;
  markNotificationRead: (id: string) => void;
  clearNotifications: () => void;
  setGlobalLoading: (loading: boolean) => void;
  addEvent: (event: ContractEvent) => void;
  processEventBuffer: () => void;
}

export const useAppStore = create<AppState>()(
  devtools(
    persist(
      immer((set, get) => ({
        // Initial state
        isConnected: false,
        networkId: 0,
        blockNumber: 0n,
        theme: 'light',
        sidebarOpen: false,
        modals: {
          walletConnect: false,
          createCampaign: false,
          contribute: false,
          createIntent: false,
        },
        notifications: [],
        globalLoading: false,
        lastSync: 0,
        eventBuffer: [],
        
        // Actions
        setConnectionStatus: (isConnected) => set((state) => {
          state.isConnected = isConnected;
        }),
        
        setNetworkId: (networkId) => set((state) => {
          state.networkId = networkId;
        }),
        
        updateBlockNumber: (blockNumber) => set((state) => {
          state.blockNumber = blockNumber;
          state.lastSync = Date.now();
        }),
        
        setTheme: (theme) => set((state) => {
          state.theme = theme;
        }),
        
        toggleSidebar: () => set((state) => {
          state.sidebarOpen = !state.sidebarOpen;
        }),
        
        openModal: (modal) => set((state) => {
          state.modals[modal] = true;
        }),
        
        closeModal: (modal) => set((state) => {
          state.modals[modal] = false;
        }),
        
        addNotification: (notification) => set((state) => {
          const newNotification = {
            ...notification,
            id: crypto.randomUUID(),
            timestamp: Date.now(),
            read: false,
          };
          state.notifications.unshift(newNotification);
          
          // Keep only last 50 notifications
          if (state.notifications.length > 50) {
            state.notifications = state.notifications.slice(0, 50);
          }
        }),
        
        markNotificationRead: (id) => set((state) => {
          const notification = state.notifications.find(n => n.id === id);
          if (notification) {
            notification.read = true;
          }
        }),
        
        clearNotifications: () => set((state) => {
          state.notifications = [];
        }),
        
        setGlobalLoading: (loading) => set((state) => {
          state.globalLoading = loading;
        }),
        
        addEvent: (event) => set((state) => {
          state.eventBuffer.push(event);
        }),
        
        processEventBuffer: () => {
          const events = get().eventBuffer;
          // Process events and update relevant stores
          events.forEach(event => {
            // Handle different event types
            switch (event.type) {
              case 'CampaignCreated':
                // Update campaign store
                break;
              case 'Contribution':
                // Update campaign and user stores
                break;
              case 'CampaignSettled':
                // Update campaign status
                break;
            }
          });
          
          set((state) => {
            state.eventBuffer = [];
          });
        },
      })),
      {
        name: 'app-store',
        partialize: (state) => ({
          theme: state.theme,
          notifications: state.notifications.filter(n => !n.read),
        }),
      }
    ),
    { name: 'AppStore' }
  )
);
```

---

## 🔄 React Query Integration

### 1. Query Configuration

```typescript
// src/lib/queryClient.ts
import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      gcTime: 1000 * 60 * 30, // 30 minutes
      refetchOnWindowFocus: false,
      retry: (failureCount, error) => {
        // Don't retry user-rejected transactions
        if (error.message?.includes('User denied')) {
          return false;
        }
        return failureCount < 3;
      },
    },
    mutations: {
      retry: 1,
    },
  },
});
```

### 2. Campaign Queries

```typescript
// src/hooks/queries/useCampaignQueries.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useCampaignStore } from '@/stores/campaignStore';

export const useCampaigns = () => {
  const setCampaigns = useCampaignStore(state => state.setCampaigns);
  
  return useQuery({
    queryKey: ['campaigns'],
    queryFn: async () => {
      const campaigns = await fetchAllCampaigns();
      setCampaigns(campaigns);
      return campaigns;
    },
    staleTime: 1000 * 60 * 2, // 2 minutes
  });
};

export const useCampaign = (campaignId: string) => {
  return useQuery({
    queryKey: ['campaign', campaignId],
    queryFn: () => fetchCampaign(campaignId),
    enabled: !!campaignId,
  });
};

export const useCampaignProgress = (campaignId: string) => {
  return useQuery({
    queryKey: ['campaign-progress', campaignId],
    queryFn: () => fetchCampaignProgress(campaignId),
    enabled: !!campaignId,
    refetchInterval: 30000, // 30 seconds
  });
};

export const useCreateCampaignMutation = () => {
  const queryClient = useQueryClient();
  const addCampaign = useCampaignStore(state => state.addCampaign);
  
  return useMutation({
    mutationFn: createCampaign,
    onSuccess: (campaign) => {
      // Optimistic update
      addCampaign(campaign);
      
      // Invalidate and refetch
      queryClient.invalidateQueries({ queryKey: ['campaigns'] });
    },
    onError: (error) => {
      console.error('Failed to create campaign:', error);
    },
  });
};
```

### 3. User Portfolio Queries

```typescript
// src/hooks/queries/useUserQueries.ts
export const useUserPortfolio = (address: `0x${string}`) => {
  const updatePortfolio = useUserStore(state => state.updatePortfolio);
  
  return useQuery({
    queryKey: ['user-portfolio', address],
    queryFn: async () => {
      const portfolio = await fetchUserPortfolio(address);
      updatePortfolio(portfolio);
      return portfolio;
    },
    enabled: !!address,
    staleTime: 1000 * 60 * 1, // 1 minute
  });
};

export const useUserContributions = (address: `0x${string}`) => {
  return useQuery({
    queryKey: ['user-contributions', address],
    queryFn: () => fetchUserContributions(address),
    enabled: !!address,
  });
};

export const useContributeMutation = () => {
  const queryClient = useQueryClient();
  const addContribution = useUserStore(state => state.addContribution);
  
  return useMutation({
    mutationFn: contribute,
    onMutate: async ({ campaignId, amount, address }) => {
      // Optimistic update
      const contribution = {
        campaignId,
        backer: address,
        amount,
        timestamp: BigInt(Math.floor(Date.now() / 1000)),
        rewardTier: 0n,
      };
      
      addContribution(contribution);
      
      // Cancel outgoing queries
      await queryClient.cancelQueries({ queryKey: ['campaign', campaignId] });
      
      return { contribution };
    },
    onError: (error, variables, context) => {
      // Revert optimistic update
      console.error('Contribution failed:', error);
    },
    onSuccess: (result, variables) => {
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: ['campaign', variables.campaignId] });
      queryClient.invalidateQueries({ queryKey: ['user-portfolio', variables.address] });
    },
  });
};
```

---

## ⚡ Real-Time Event System

### 1. Event Listener Service

```typescript
// src/services/eventService.ts
class EventService {
  private listeners = new Map<string, Set<(event: ContractEvent) => void>>();
  private unsubscribeFunctions: Array<() => void> = [];

  async initialize() {
    try {
      // Listen to factory events
      const unsubscribeFactory = this.setupFactoryListener();
      this.unsubscribeFunctions.push(unsubscribeFactory);
      
      // Listen to all active campaign events
      const campaigns = await fetchActiveCampaigns();
      campaigns.forEach(campaign => {
        const unsubscribe = this.setupCampaignListener(campaign.campaignContract);
        this.unsubscribeFunctions.push(unsubscribe);
      });
      
      // Listen to intent manager events
      const unsubscribeIntentManager = this.setupIntentManagerListener();
      this.unsubscribeFunctions.push(unsubscribeIntentManager);
      
    } catch (error) {
      console.error('Failed to initialize event service:', error);
    }
  }

  private setupFactoryListener() {
    const factory = getCrowdfundFactory();
    
    return factory.watchEvent.CampaignCreated(
      {},
      {
        onLogs: (logs) => {
          logs.forEach(log => {
            this.emit('CampaignCreated', {
              type: 'CampaignCreated',
              data: log.args,
              blockNumber: log.blockNumber,
              timestamp: Date.now(),
            });
          });
        },
      }
    );
  }

  private setupCampaignListener(campaignAddress: `0x${string}`) {
    return publicClient.watchContractEvent({
      address: campaignAddress,
      abi: CampaignABI,
      eventName: 'Contribution',
      onLogs: (logs) => {
        logs.forEach(log => {
          this.emit('Contribution', {
            type: 'Contribution',
            data: { ...log.args, campaignAddress },
            blockNumber: log.blockNumber,
            timestamp: Date.now(),
          });
        });
      },
    });
  }

  private setupIntentManagerListener() {
    const intentManager = getConditionalIntentManager();
    
    return intentManager.watchEvent.IntentExecuted(
      {},
      {
        onLogs: (logs) => {
          logs.forEach(log => {
            this.emit('IntentExecuted', {
              type: 'IntentExecuted',
              data: log.args,
              blockNumber: log.blockNumber,
              timestamp: Date.now(),
            });
          });
        },
      }
    );
  }

  subscribe(eventType: string, callback: (event: ContractEvent) => void) {
    if (!this.listeners.has(eventType)) {
      this.listeners.set(eventType, new Set());
    }
    this.listeners.get(eventType)!.add(callback);

    // Return unsubscribe function
    return () => {
      this.listeners.get(eventType)?.delete(callback);
    };
  }

  private emit(eventType: string, event: ContractEvent) {
    const callbacks = this.listeners.get(eventType);
    if (callbacks) {
      callbacks.forEach(callback => callback(event));
    }
  }

  destroy() {
    this.unsubscribeFunctions.forEach(unsubscribe => unsubscribe());
    this.listeners.clear();
  }
}

export const eventService = new EventService();
```

### 2. Real-Time Store Updates

```typescript
// src/hooks/useRealTimeUpdates.ts
export const useRealTimeUpdates = () => {
  const updateCampaign = useCampaignStore(state => state.updateCampaign);
  const addCampaign = useCampaignStore(state => state.addCampaign);
  const addNotification = useAppStore(state => state.addNotification);
  const address = useUserStore(state => state.address);

  useEffect(() => {
    // Subscribe to campaign creation events
    const unsubscribeCreated = eventService.subscribe('CampaignCreated', (event) => {
      addCampaign(event.data);
      addNotification({
        type: 'info',
        title: 'New Campaign',
        message: `Campaign "${event.data.title}" has been created!`,
      });
    });

    // Subscribe to contribution events
    const unsubscribeContribution = eventService.subscribe('Contribution', (event) => {
      const campaignId = event.data.campaignId.toString();
      
      // Update campaign raised amount
      updateCampaign(campaignId, {
        raisedAmount: event.data.newTotal,
      });

      // Notify if user contributed
      if (event.data.contributor === address) {
        addNotification({
          type: 'success',
          title: 'Contribution Successful',
          message: `Successfully contributed ${formatEther(event.data.amount)} ETH!`,
        });
      }
    });

    // Subscribe to intent execution
    const unsubscribeIntent = eventService.subscribe('IntentExecuted', (event) => {
      if (event.data.creator === address) {
        addNotification({
          type: 'success',
          title: 'Intent Executed',
          message: 'Your conditional intent has been triggered!',
        });
      }
    });

    return () => {
      unsubscribeCreated();
      unsubscribeContribution();
      unsubscribeIntent();
    };
  }, [address]);
};
```

---

## 💾 Persistence & Offline Support

### 1. Offline Cache Service

```typescript
// src/services/offlineCache.ts
import Dexie from 'dexie';

class OfflineCache extends Dexie {
  campaigns!: Dexie.Table<CampaignData, string>;
  contributions!: Dexie.Table<ContributionData, string>;
  userPortfolio!: Dexie.Table<any, string>;
  metadata!: Dexie.Table<any, string>;

  constructor() {
    super('CrowdfundingCache');
    
    this.version(1).stores({
      campaigns: 'id, creator, category, deadline, isActive',
      contributions: 'id, campaignId, backer, timestamp',
      userPortfolio: 'address',
      metadata: 'uri',
    });
  }

  async cacheCampaigns(campaigns: CampaignData[]) {
    await this.campaigns.bulkPut(campaigns);
  }

  async getCachedCampaigns(): Promise<CampaignData[]> {
    return await this.campaigns.toArray();
  }

  async cacheUserPortfolio(address: string, portfolio: any) {
    await this.userPortfolio.put({ address, ...portfolio });
  }

  async getCachedUserPortfolio(address: string) {
    return await this.userPortfolio.get(address);
  }
}

export const offlineCache = new OfflineCache();
```

### 2. Offline-First Hooks

```typescript
// src/hooks/useOfflineFirst.ts
export const useOfflineFirstCampaigns = () => {
  const [campaigns, setCampaigns] = useState<CampaignData[]>([]);
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const loadCampaigns = async () => {
      try {
        if (isOnline) {
          // Try to fetch from network
          const freshCampaigns = await fetchAllCampaigns();
          setCampaigns(freshCampaigns);
          await offlineCache.cacheCampaigns(freshCampaigns);
        } else {
          // Fallback to cache
          const cachedCampaigns = await offlineCache.getCachedCampaigns();
          setCampaigns(cachedCampaigns);
        }
      } catch (error) {
        // If network fails, try cache
        const cachedCampaigns = await offlineCache.getCachedCampaigns();
        setCampaigns(cachedCampaigns);
      }
    };

    loadCampaigns();

    // Listen for online/offline events
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [isOnline]);

  return { campaigns, isOnline };
};
```

---

## 🎭 State Synchronization

### 1. Cross-Tab Synchronization

```typescript
// src/hooks/useCrossTabSync.ts
export const useCrossTabSync = () => {
  const campaignStore = useCampaignStore();
  const userStore = useUserStore();

  useEffect(() => {
    const channel = new BroadcastChannel('crowdfunding-sync');

    channel.addEventListener('message', (event) => {
      const { type, data } = event.data;
      
      switch (type) {
        case 'CAMPAIGN_UPDATED':
          campaignStore.updateCampaign(data.id, data.updates);
          break;
        case 'USER_CONTRIBUTION':
          userStore.addContribution(data.contribution);
          break;
        case 'PORTFOLIO_UPDATED':
          userStore.updatePortfolio(data.portfolio);
          break;
      }
    });

    return () => {
      channel.close();
    };
  }, []);

  const syncCampaignUpdate = (id: string, updates: any) => {
    const channel = new BroadcastChannel('crowdfunding-sync');
    channel.postMessage({
      type: 'CAMPAIGN_UPDATED',
      data: { id, updates },
    });
    channel.close();
  };

  return { syncCampaignUpdate };
};
```

### 2. State Validation & Recovery

```typescript
// src/utils/stateValidation.ts
import { z } from 'zod';

const CampaignDataSchema = z.object({
  id: z.bigint(),
  creator: z.string().regex(/^0x[a-fA-F0-9]{40}$/),
  metadataURI: z.string(),
  fundingGoal: z.bigint().positive(),
  raisedAmount: z.bigint().nonnegative(),
  deadline: z.bigint().positive(),
  bonusType: z.number().int().min(0).max(3),
  bonusRate: z.bigint().nonnegative(),
  isActive: z.boolean(),
  campaignContract: z.string().regex(/^0x[a-fA-F0-9]{40}$/),
});

export const validateCampaignData = (data: any): CampaignData | null => {
  try {
    return CampaignDataSchema.parse(data);
  } catch (error) {
    console.error('Invalid campaign data:', error);
    return null;
  }
};

export const sanitizeState = (campaigns: Map<string, any>): Map<string, CampaignData> => {
  const sanitized = new Map<string, CampaignData>();
  
  campaigns.forEach((campaign, id) => {
    const validated = validateCampaignData(campaign);
    if (validated) {
      sanitized.set(id, validated);
    }
  });
  
  return sanitized;
};
```

---

## 📊 Performance Monitoring

### 1. State Performance Metrics

```typescript
// src/utils/performance.ts
class StatePerformanceMonitor {
  private metrics = new Map<string, number[]>();

  measureStateUpdate(storeId: string, startTime: number, endTime: number) {
    const duration = endTime - startTime;
    
    if (!this.metrics.has(storeId)) {
      this.metrics.set(storeId, []);
    }
    
    const updates = this.metrics.get(storeId)!;
    updates.push(duration);
    
    // Keep only last 100 measurements
    if (updates.length > 100) {
      updates.shift();
    }
    
    // Log slow updates
    if (duration > 100) {
      console.warn(`Slow state update in ${storeId}: ${duration}ms`);
    }
  }

  getAverageUpdateTime(storeId: string): number {
    const updates = this.metrics.get(storeId);
    if (!updates || updates.length === 0) return 0;
    
    return updates.reduce((sum, time) => sum + time, 0) / updates.length;
  }

  logPerformanceReport() {
    console.group('State Performance Report');
    this.metrics.forEach((updates, storeId) => {
      const avg = this.getAverageUpdateTime(storeId);
      console.log(`${storeId}: ${avg.toFixed(2)}ms average`);
    });
    console.groupEnd();
  }
}

export const statePerformanceMonitor = new StatePerformanceMonitor();
```

---

## 🔧 Development Tools

### 1. Redux DevTools Integration

```typescript
// src/stores/devtools.ts
export const devtoolsConfig = {
  name: 'CrowdfundingApp',
  actionCreators: {},
  serialize: {
    map: true,
    set: true,
  },
  features: {
    pause: true,
    lock: true,
    persist: true,
    export: true,
    import: 'custom',
    jump: true,
    skip: true,
    reorder: true,
    dispatch: true,
    test: true,
  },
};
```

### 2. State Debugging Utilities

```typescript
// src/utils/debug.ts
export const debugState = () => {
  const campaignState = useCampaignStore.getState();
  const userState = useUserStore.getState();
  const appState = useAppStore.getState();
  
  console.group('Current State Snapshot');
  console.log('Campaigns:', campaignState.campaigns.size);
  console.log('User Address:', userState.address);
  console.log('Network:', appState.networkId);
  console.log('Last Sync:', new Date(appState.lastSync));
  console.groupEnd();
};

// Make available globally in development
if (process.env.NODE_ENV === 'development') {
  (window as any).debugState = debugState;
}
```

This comprehensive state management architecture ensures scalable, performant, and maintainable state handling for the entire crowdfunding platform, with robust offline support and real-time synchronization capabilities.
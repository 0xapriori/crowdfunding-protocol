import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import { ContributionData, ConditionalIntent, UserPortfolio } from '@/types/contracts';

interface UserPreferences {
  notifications: boolean;
  autoClaimRefunds: boolean;
  defaultContributionAmount: string;
  favoriteCategories: string[];
}

interface UserState {
  // Profile
  address: `0x${string}` | null;
  ensName: string | null;
  avatar: string | null;
  
  // Portfolio
  portfolio: UserPortfolio;
  
  // Contributions
  contributions: Map<string, ContributionData>;
  
  // Conditional Intents
  intents: Map<string, ConditionalIntent>;
  
  // Preferences
  preferences: UserPreferences;
  
  // UI State
  showOnboarding: boolean;
  lastVisit: number;
  
  // Actions
  setAddress: (address: `0x${string}` | null) => void;
  setProfile: (ensName: string | null, avatar: string | null) => void;
  updatePortfolio: (portfolio: Partial<UserPortfolio>) => void;
  addContribution: (contribution: ContributionData) => void;
  updateContribution: (id: string, updates: Partial<ContributionData>) => void;
  addIntent: (intent: ConditionalIntent) => void;
  removeIntent: (id: string) => void;
  updatePreferences: (preferences: Partial<UserPreferences>) => void;
  completeOnboarding: () => void;
  
  // Computed
  getContributionsForCampaign: (campaignId: bigint) => ContributionData[];
  getActiveIntents: () => ConditionalIntent[];
  getTotalInvested: () => bigint;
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
          
          // Clear data when address changes
          if (!address) {
            state.contributions.clear();
            state.intents.clear();
            state.portfolio = {
              totalInvested: 0n,
              activeContributions: 0,
              successfulCampaigns: 0,
              failedCampaigns: 0,
              totalReturns: 0n,
              roi: 0,
              claimableRefunds: 0n,
            };
          }
        }),
        
        setProfile: (ensName, avatar) => set((state) => {
          state.ensName = ensName;
          state.avatar = avatar;
        }),
        
        updatePortfolio: (portfolio) => set((state) => {
          Object.assign(state.portfolio, portfolio);
        }),
        
        addContribution: (contribution) => set((state) => {
          const key = `${contribution.campaignId}-${contribution.backer}`;
          state.contributions.set(key, contribution);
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
        
        // Computed getters
        getContributionsForCampaign: (campaignId) => {
          const contributions = Array.from(get().contributions.values());
          return contributions.filter(contribution => 
            contribution.campaignId === campaignId
          );
        },
        
        getActiveIntents: () => {
          const intents = Array.from(get().intents.values());
          return intents.filter(intent => intent.isActive);
        },
        
        getTotalInvested: () => {
          const contributions = Array.from(get().contributions.values());
          return contributions.reduce((total, contribution) => 
            total + contribution.amount, 0n
          );
        },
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
import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import { CampaignData } from '@/types/contracts';

interface CampaignFilters {
  category: string;
  bonusRate: { min: number; max: number };
  fundingStatus: 'all' | 'active' | 'funded' | 'failed';
  timeRemaining: 'all' | 'ending-soon' | 'just-started';
  sortBy: 'recent' | 'popular' | 'ending' | 'bonus-rate';
}

interface CampaignState {
  // Core Data
  campaigns: Map<string, CampaignData>;
  selectedCampaign: string | null;
  realDataLoaded: boolean;
  
  // UI State
  loading: {
    campaigns: boolean;
    creating: boolean;
    contributing: boolean;
  };
  
  // Filters & Search
  filters: CampaignFilters;
  searchQuery: string;
  
  // Actions
  setCampaigns: (campaigns: CampaignData[]) => void;
  addCampaign: (campaign: CampaignData) => void;
  updateCampaign: (id: string, updates: Partial<CampaignData>) => void;
  selectCampaign: (id: string) => void;
  setLoading: (type: keyof CampaignState['loading'], loading: boolean) => void;
  updateFilters: (filters: Partial<CampaignFilters>) => void;
  setSearchQuery: (query: string) => void;
  setRealDataLoaded: (loaded: boolean) => void;
  
  // Computed
  filteredCampaigns: () => CampaignData[];
  activeCampaigns: () => CampaignData[];
  userCampaigns: (address: string) => CampaignData[];
}

export const useCampaignStore = create<CampaignState>()(
  devtools(
    persist(
      immer((set, get) => ({
        // Initial state
        campaigns: new Map(),
        selectedCampaign: null,
        realDataLoaded: false,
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

        setRealDataLoaded: (loaded) => set((state) => {
          state.realDataLoaded = loaded;
        }),
        
        // Computed getters
        filteredCampaigns: () => {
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
              const bonusRate = Number(campaign.bonusRate) / 100; // Convert from basis points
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
        
        activeCampaigns: () => {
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
          // Only persist filters and selected campaign
          filters: state.filters,
          selectedCampaign: state.selectedCampaign,
        }),
      }
    ),
    { name: 'CampaignStore' }
  )
);
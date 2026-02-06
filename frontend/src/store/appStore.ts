import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import { ContractEvent } from '@/types/contracts';

interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  timestamp: number;
  read: boolean;
}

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
    networkSwitch: boolean;
  };
  
  // Notifications
  notifications: Notification[];
  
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
  closeAllModals: () => void;
  addNotification: (notification: Omit<Notification, 'id' | 'timestamp' | 'read'>) => void;
  markNotificationRead: (id: string) => void;
  clearNotifications: () => void;
  removeNotification: (id: string) => void;
  setGlobalLoading: (loading: boolean) => void;
  addEvent: (event: ContractEvent) => void;
  processEventBuffer: () => void;
  
  // Computed
  unreadNotificationCount: () => number;
  recentNotifications: () => Notification[];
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
          networkSwitch: false,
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
          // Apply theme to document
          if (typeof document !== 'undefined') {
            document.documentElement.className = theme;
          }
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
        
        closeAllModals: () => set((state) => {
          Object.keys(state.modals).forEach(key => {
            state.modals[key as keyof typeof state.modals] = false;
          });
        }),
        
        addNotification: (notification) => set((state) => {
          const newNotification: Notification = {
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
          
          // Auto-remove success notifications after 5 seconds
          if (notification.type === 'success') {
            setTimeout(() => {
              set((state) => {
                const index = state.notifications.findIndex(n => n.id === newNotification.id);
                if (index > -1) {
                  state.notifications.splice(index, 1);
                }
              });
            }, 5000);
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
        
        removeNotification: (id) => set((state) => {
          const index = state.notifications.findIndex(n => n.id === id);
          if (index > -1) {
            state.notifications.splice(index, 1);
          }
        }),
        
        setGlobalLoading: (loading) => set((state) => {
          state.globalLoading = loading;
        }),
        
        addEvent: (event) => set((state) => {
          state.eventBuffer.push(event);
          
          // Process buffer if it gets too large
          if (state.eventBuffer.length > 10) {
            get().processEventBuffer();
          }
        }),
        
        processEventBuffer: () => {
          const state = get();
          const events = state.eventBuffer;
          
          // Process events and update relevant stores
          events.forEach(event => {
            switch (event.type) {
              case 'CampaignCreated':
                state.addNotification({
                  type: 'info',
                  title: 'New Campaign',
                  message: 'A new campaign has been created!',
                });
                break;
              case 'Contribution':
                state.addNotification({
                  type: 'success',
                  title: 'Contribution Made',
                  message: `Contribution of ${event.data.amount} ETH received!`,
                });
                break;
              case 'CampaignSettled':
                state.addNotification({
                  type: 'info',
                  title: 'Campaign Settled',
                  message: 'A campaign has been settled. Check your rewards!',
                });
                break;
            }
          });
          
          set((state) => {
            state.eventBuffer = [];
          });
        },
        
        // Computed getters
        unreadNotificationCount: () => {
          const notifications = get().notifications;
          return notifications.filter(n => !n.read).length;
        },
        
        recentNotifications: () => {
          const notifications = get().notifications;
          return notifications.slice(0, 5);
        },
      })),
      {
        name: 'app-store',
        partialize: (state) => ({
          theme: state.theme,
          sidebarOpen: state.sidebarOpen,
          // Don't persist notifications as they should be fresh on reload
        }),
      }
    ),
    { name: 'AppStore' }
  )
);
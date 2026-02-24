'use client';

import { useEffect } from 'react';
import { useCampaigns } from '@/hooks/useCampaigns';
import { useCampaignStore } from '@/store';
import { useAccount } from 'wagmi';

interface CampaignDataProviderProps {
  children: React.ReactNode;
}

export function CampaignDataProvider({ children }: CampaignDataProviderProps) {
  const { isConnected } = useAccount();
  const { campaigns, loading } = useCampaigns();
  const { setCampaigns, setLoading, setRealDataLoaded, realDataLoaded } = useCampaignStore();

  useEffect(() => {
    setLoading('campaigns', loading);
  }, [loading, setLoading]);

  useEffect(() => {
    if (campaigns.length > 0) {
      setCampaigns(campaigns);
      setRealDataLoaded(true);
      console.log('Loaded real campaign data:', campaigns.length, 'campaigns');
    } else if (!loading && !realDataLoaded) {
      // If no real campaigns are found and we're not loading, 
      // keep any existing mock data but mark as not real data
      console.log('No real campaigns found, keeping mock data if any');
    }
  }, [campaigns, setCampaigns, setRealDataLoaded, loading, realDataLoaded]);

  return <>{children}</>;
}
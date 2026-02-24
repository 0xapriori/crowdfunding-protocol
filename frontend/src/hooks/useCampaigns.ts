'use client';

import { useState, useEffect } from 'react';
import { useContracts } from './useContracts';
import { CampaignData } from '@/types/contracts';
import { formatEther } from 'viem';

export function useCampaigns() {
  const contracts = useContracts();
  const [campaigns, setCampaigns] = useState<CampaignData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCampaigns = async () => {
    if (!contracts?.factory) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      // Get total number of campaigns
      const campaignCount = await contracts.factory.read.campaignCounter();
      console.log('Total campaigns:', campaignCount);

      const campaignPromises = [];
      
      // Fetch data for each campaign (starting from ID 1)
      for (let i = 1; i <= Number(campaignCount); i++) {
        campaignPromises.push(fetchCampaignData(BigInt(i)));
      }

      const campaignResults = await Promise.allSettled(campaignPromises);
      const validCampaigns = campaignResults
        .filter((result): result is PromiseFulfilledResult<CampaignData> => 
          result.status === 'fulfilled' && result.value !== null
        )
        .map(result => result.value);

      setCampaigns(validCampaigns);
      console.log('Fetched campaigns:', validCampaigns.length);
    } catch (err) {
      console.error('Error fetching campaigns:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch campaigns');
    } finally {
      setLoading(false);
    }
  };

  const fetchCampaignData = async (campaignId: bigint): Promise<CampaignData | null> => {
    if (!contracts?.factory) return null;

    try {
      // Get campaign basic data
      const campaignData = await contracts.factory.read.getCampaign([campaignId]) as any;
      
      // Get campaign contract address
      const campaignAddress = await contracts.factory.read.getCampaignContract([campaignId]);
      
      if (!campaignAddress || campaignAddress === '0x0000000000000000000000000000000000000000') {
        return null;
      }

      // Get additional data from campaign contract
      const campaignContract = contracts.getCampaignContract(campaignAddress as `0x${string}`);
      
      // Fetch metadata from IPFS
      let metadata = null;
      try {
        if (campaignData.metadataURI.startsWith('ipfs://')) {
          const ipfsHash = campaignData.metadataURI.replace('ipfs://', '');
          const response = await fetch(`https://ipfs.io/ipfs/${ipfsHash}`);
          if (response.ok) {
            metadata = await response.json();
          }
        }
      } catch (metadataError) {
        console.warn('Failed to fetch metadata for campaign', campaignId, metadataError);
        // Use default metadata if IPFS fails
        metadata = {
          title: `Campaign ${campaignId}`,
          description: 'Crowdfunding campaign',
          category: 'Other',
        };
      }

      // Calculate derived values
      const now = Math.floor(Date.now() / 1000);
      const deadline = Number(campaignData.deadline);
      const timeRemaining = Math.max(0, deadline - now);
      const progressPercent = Math.min(
        100, 
        Number(campaignData.raisedAmount * 100n / campaignData.fundingGoal)
      );

      return {
        id: campaignId,
        creator: campaignData.creator,
        metadataURI: campaignData.metadataURI,
        fundingGoal: campaignData.fundingGoal,
        raisedAmount: campaignData.raisedAmount,
        deadline: campaignData.deadline,
        bonusType: campaignData.bonusType,
        bonusRate: campaignData.bonusRate,
        minContribution: campaignData.minContribution,
        maxContribution: campaignData.maxContribution,
        isActive: campaignData.isActive,
        campaignContract: campaignAddress as `0x${string}`,
        metadata,
        progressPercent,
        timeRemaining,
        successProbability: Math.min(95, Math.max(5, progressPercent * 0.8 + 20)), // Heuristic
      };
    } catch (err) {
      console.error(`Error fetching campaign ${campaignId}:`, err);
      return null;
    }
  };

  const refetchCampaigns = () => {
    fetchCampaigns();
  };

  useEffect(() => {
    fetchCampaigns();
  }, [contracts?.factory]);

  return {
    campaigns,
    loading,
    error,
    refetch: refetchCampaigns,
    fetchCampaignData,
  };
}
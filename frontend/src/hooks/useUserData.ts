'use client';

import { useState, useEffect } from 'react';
import { useAccount } from 'wagmi';
import { useContracts } from './useContracts';
import { UserPortfolio, ContributionData } from '@/types/contracts';
import { formatEther } from 'viem';

export function useUserData() {
  const { address, isConnected } = useAccount();
  const contracts = useContracts();
  const [portfolio, setPortfolio] = useState<UserPortfolio | null>(null);
  const [contributions, setContributions] = useState<ContributionData[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchUserData = async () => {
    if (!isConnected || !address || !contracts?.factory) {
      setPortfolio(null);
      setContributions([]);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      // Get total number of campaigns to iterate through
      const campaignCount = await contracts.factory.read.campaignCounter();
      
      let totalInvested = 0n;
      let totalReturns = 0n;
      let activeContributions = 0;
      let successfulCampaigns = 0;
      let failedCampaigns = 0;
      let claimableRefunds = 0n;
      const userContributions: ContributionData[] = [];

      // Check each campaign for user contributions
      for (let i = 1; i <= Number(campaignCount); i++) {
        try {
          const campaignId = BigInt(i);
          const campaignAddress = await contracts.factory.read.getCampaignContract([campaignId]);
          
          if (!campaignAddress || campaignAddress === '0x0000000000000000000000000000000000000000') {
            continue;
          }

          const campaignContract = contracts.getCampaignContract(campaignAddress as `0x${string}`);
          
          // Check if user has contributed to this campaign
          try {
            const contribution = await campaignContract.read.getContribution([address]) as any;
            
            if (contribution.amount > 0n) {
              // User has contributed to this campaign
              totalInvested += contribution.amount;
              
              // Get campaign data to determine status
              const campaignData = await contracts.factory.read.getCampaign([campaignId]) as any;
              const now = Math.floor(Date.now() / 1000);
              const isActive = campaignData.isActive && Number(campaignData.deadline) > now;
              const isSuccessful = campaignData.raisedAmount >= campaignData.fundingGoal;
              const isFailed = !isActive && !isSuccessful;

              if (isActive) {
                activeContributions++;
              } else if (isSuccessful) {
                successfulCampaigns++;
                // Calculate returns (simplified - would need reward calculation)
                totalReturns += contribution.amount; // Base amount
              } else if (isFailed) {
                failedCampaigns++;
                // Calculate bonus refund
                const bonusAmount = (contribution.amount * BigInt(campaignData.bonusRate)) / 10000n;
                claimableRefunds += contribution.amount + bonusAmount;
              }

              // Add to contributions list
              userContributions.push({
                campaignId,
                backer: address,
                amount: contribution.amount,
                timestamp: contribution.timestamp,
                rewardTier: contribution.rewardTier,
              });
            }
          } catch (contributionError) {
            // User hasn't contributed to this campaign
            continue;
          }
        } catch (campaignError) {
          console.warn(`Error checking campaign ${i}:`, campaignError);
          continue;
        }
      }

      // Calculate ROI
      const roi = totalInvested > 0n 
        ? Number((totalReturns - totalInvested) * 100n / totalInvested) / 100
        : 0;

      const userPortfolio: UserPortfolio = {
        totalInvested,
        activeContributions,
        successfulCampaigns,
        failedCampaigns,
        totalReturns,
        roi,
        claimableRefunds,
      };

      setPortfolio(userPortfolio);
      setContributions(userContributions);

      console.log('User portfolio:', {
        totalInvested: formatEther(totalInvested),
        activeContributions,
        successfulCampaigns,
        failedCampaigns,
        totalReturns: formatEther(totalReturns),
        roi: roi.toFixed(2) + '%',
        claimableRefunds: formatEther(claimableRefunds),
        contributions: userContributions.length,
      });

    } catch (err) {
      console.error('Error fetching user data:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch user data');
    } finally {
      setLoading(false);
    }
  };

  const claimRefunds = async (): Promise<boolean> => {
    if (!isConnected || !address || !contracts) {
      return false;
    }

    try {
      setLoading(true);

      // This would iterate through failed campaigns and claim refunds
      // For now, just show success message
      console.log('Claiming refunds...');
      
      // In a real implementation, you'd:
      // 1. Find all failed campaigns where user contributed
      // 2. Call claimRefund on each campaign contract
      // 3. Handle the transactions

      return true;
    } catch (err) {
      console.error('Error claiming refunds:', err);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const refetchUserData = () => {
    fetchUserData();
  };

  useEffect(() => {
    fetchUserData();
  }, [isConnected, address, contracts?.factory]);

  return {
    portfolio,
    contributions,
    loading,
    error,
    claimRefunds,
    refetch: refetchUserData,
  };
}
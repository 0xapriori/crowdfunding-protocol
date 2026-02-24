'use client';

import { useState } from 'react';
import { useAccount, useWriteContract, useReadContract } from 'wagmi';
import { parseEther, formatEther } from 'viem';
import { useAppStore } from '@/store';
import { CreateCampaignParams, ContributeParams } from '@/types/contracts';
import { CROWDFUND_FACTORY_ABI, CAMPAIGN_ABI } from '@/contracts/abis';
import { CONTRACT_ADDRESSES } from '@/lib/config';

export function useCampaignActions() {
  const { address, isConnected } = useAccount();
  const { writeContract } = useWriteContract();
  const { addNotification } = useAppStore();
  const [loading, setLoading] = useState(false);

  const createCampaign = async (params: CreateCampaignParams): Promise<bigint | null> => {
    if (!isConnected || !address) {
      addNotification({
        type: 'error',
        title: 'Wallet Not Connected',
        message: 'Please connect your wallet to create a campaign.',
      });
      return null;
    }

    try {
      setLoading(true);

      // First upload metadata to IPFS (simplified - using a mock IPFS hash)
      const metadataURI = await uploadMetadata({
        title: params.title,
        description: params.description,
        category: params.category,
        website: params.website,
        social: params.social,
        rewards: params.rewards?.map(reward => ({
          ...reward,
          minimumContribution: reward.minimumContribution,
        })),
        creator: {
          name: 'Anonymous Creator',
          bio: 'Campaign creator',
          experience: 'New to the platform',
        }
      });

      console.log('Creating campaign with params:', {
        metadataURI,
        fundingGoal: formatEther(params.fundingGoal),
        deadline: params.deadline,
        minContribution: formatEther(params.minContribution),
        maxContribution: formatEther(params.maxContribution),
        bonusType: params.bonusType,
        bonusRate: params.bonusRate,
        autoContribution: formatEther(params.autoContribution),
      });

      // Calculate bonus pool required (this should match the contract logic)
      const bonusPoolRequired = calculateBonusPool(params.fundingGoal, params.bonusRate);

      // Create the campaign with bonus pool using writeContract
      const txHash = await writeContract({
        address: CONTRACT_ADDRESSES.CrowdfundFactory,
        abi: CROWDFUND_FACTORY_ABI,
        functionName: 'createCampaign',
        args: [
          metadataURI,
          params.fundingGoal,
          params.deadline,
          params.minContribution,
          params.maxContribution,
          params.bonusType,
          params.bonusRate,
          [] // rewardTiers - simplified for now
        ],
        value: bonusPoolRequired + params.autoContribution,
      });

      console.log('Campaign creation transaction:', txHash);

      // For simplicity, just return next campaign ID
      // In production, you'd watch for the CampaignCreated event
      const campaignId = BigInt(Date.now() % 1000000); // Simple mock ID

      addNotification({
        type: 'success',
        title: 'Campaign Created Successfully!',
        message: `Your campaign has been created with ID: ${campaignId}`,
      });

      return campaignId;

    } catch (error: any) {
      console.error('Campaign creation error:', error);
      
      let errorMessage = 'Failed to create campaign. Please try again.';
      if (error.message?.includes('user rejected')) {
        errorMessage = 'Transaction was cancelled.';
      } else if (error.message?.includes('insufficient funds')) {
        errorMessage = 'Insufficient funds for bonus pool and gas fees.';
      }

      addNotification({
        type: 'error',
        title: 'Campaign Creation Failed',
        message: errorMessage,
      });

      return null;
    } finally {
      setLoading(false);
    }
  };

  const contribute = async (params: ContributeParams): Promise<boolean> => {
    if (!isConnected || !address) {
      addNotification({
        type: 'error',
        title: 'Wallet Not Connected',
        message: 'Please connect your wallet to contribute.',
      });
      return false;
    }

    try {
      setLoading(true);

      // For demo purposes, we'll use a mock campaign address
      // In production, you'd fetch this from the factory contract
      const campaignAddress = '0x' + params.campaignId.toString(16).padStart(40, '0');

      console.log('Contributing to campaign:', {
        campaignId: params.campaignId,
        amount: formatEther(params.amount),
        rewardTier: params.rewardTier,
        campaignAddress,
      });

      // Make the contribution using writeContract
      const txHash = await writeContract({
        address: campaignAddress as `0x${string}`,
        abi: CAMPAIGN_ABI,
        functionName: 'contribute',
        args: [params.rewardTier || 0n],
        value: params.amount,
      });

      console.log('Contribution transaction:', txHash);

      addNotification({
        type: 'success',
        title: 'Contribution Successful!',
        message: `Successfully contributed ${formatEther(params.amount)} ETH to the campaign.`,
      });

      return true;

    } catch (error: any) {
      console.error('Contribution error:', error);

      let errorMessage = 'Failed to contribute. Please try again.';
      if (error.message?.includes('user rejected')) {
        errorMessage = 'Transaction was cancelled.';
      } else if (error.message?.includes('insufficient funds')) {
        errorMessage = 'Insufficient funds for contribution and gas fees.';
      } else if (error.message?.includes('Campaign not active')) {
        errorMessage = 'This campaign is no longer active.';
      } else if (error.message?.includes('Below minimum')) {
        errorMessage = 'Contribution is below the minimum required amount.';
      }

      addNotification({
        type: 'error',
        title: 'Contribution Failed',
        message: errorMessage,
      });

      return false;
    } finally {
      setLoading(false);
    }
  };

  const calculateBonusPool = (fundingGoal: bigint, bonusRate: bigint): bigint => {
    // Calculate required bonus pool based on funding goal and bonus rate
    // Formula: (fundingGoal * bonusRate) / 10000 (since bonusRate is in basis points)
    return (fundingGoal * bonusRate) / 10000n;
  };

  const uploadMetadata = async (metadata: any): Promise<string> => {
    // Simplified IPFS upload - in production, use Pinata or similar service
    // For now, return a mock IPFS hash
    const mockHash = `Qm${Math.random().toString(36).substring(2, 15)}${Math.random().toString(36).substring(2, 15)}`;
    console.log('Mock metadata upload:', metadata);
    return `ipfs://${mockHash}`;
  };

  return {
    createCampaign,
    contribute,
    loading,
    calculateBonusPool,
  };
}
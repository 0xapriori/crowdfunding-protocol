'use client';

import { useMemo } from 'react';
import { usePublicClient, useWalletClient } from 'wagmi';
import { getContract } from 'viem';
import { CROWDFUND_FACTORY_ABI, CONDITIONAL_INTENT_MANAGER_ABI, CAMPAIGN_ABI } from '@/contracts/abis';
import { CONTRACT_ADDRESSES } from '@/lib/config';

export function useContracts() {
  const publicClient = usePublicClient();
  const { data: walletClient } = useWalletClient();

  const contracts = useMemo(() => {
    if (!publicClient) return null;

    const factoryContract = getContract({
      address: CONTRACT_ADDRESSES.CrowdfundFactory,
      abi: CROWDFUND_FACTORY_ABI,
      client: publicClient,
    });

    const factoryWithWallet = walletClient ? getContract({
      address: CONTRACT_ADDRESSES.CrowdfundFactory,
      abi: CROWDFUND_FACTORY_ABI,
      client: walletClient,
    }) : null;

    const intentManagerContract = getContract({
      address: CONTRACT_ADDRESSES.ConditionalIntentManager,
      abi: CONDITIONAL_INTENT_MANAGER_ABI,
      client: publicClient,
    });

    return {
      factory: factoryContract,
      factoryWrite: factoryWithWallet,
      intentManager: intentManagerContract,
      getCampaignContract: (address: `0x${string}`) => getContract({
        address,
        abi: CAMPAIGN_ABI,
        client: publicClient,
      }),
      getCampaignWriteContract: (address: `0x${string}`) => walletClient ? getContract({
        address,
        abi: CAMPAIGN_ABI,
        client: walletClient,
      }) : null,
    };
  }, [publicClient, walletClient]);

  return contracts;
}
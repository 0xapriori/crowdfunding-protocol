'use client';

import { useEffect, useState } from 'react';
import { useCampaignStore } from '@/store';
import { CampaignCard } from './CampaignCard';
import { CampaignData } from '@/types/contracts';
import { mockCampaignMetadata } from '@/lib/ipfs';
import { parseEther } from 'viem';

// Mock campaign data for demonstration
const mockCampaigns: CampaignData[] = [
  {
    id: 1n,
    creator: '0x1234567890123456789012345678901234567890',
    metadataURI: 'ipfs://QmMockCampaign1',
    fundingGoal: parseEther('10'),
    raisedAmount: parseEther('8.5'),
    deadline: BigInt(Math.floor(Date.now() / 1000) + 86400 * 5), // 5 days from now
    bonusType: 1, // Proportional
    bonusRate: 1200n, // 12%
    minContribution: parseEther('0.1'),
    maxContribution: parseEther('5'),
    isActive: true,
    campaignContract: '0x1111111111111111111111111111111111111111',
    metadata: mockCampaignMetadata,
    progressPercent: 85,
    timeRemaining: 86400 * 5,
    successProbability: 92,
  },
  {
    id: 2n,
    creator: '0x2345678901234567890123456789012345678901',
    metadataURI: 'ipfs://QmMockCampaign2',
    fundingGoal: parseEther('5'),
    raisedAmount: parseEther('2.1'),
    deadline: BigInt(Math.floor(Date.now() / 1000) + 86400 * 12), // 12 days from now
    bonusType: 1, // Proportional
    bonusRate: 1500n, // 15%
    minContribution: parseEther('0.05'),
    maxContribution: parseEther('2'),
    isActive: true,
    campaignContract: '0x2222222222222222222222222222222222222222',
    metadata: {
      ...mockCampaignMetadata,
      title: 'Decentralized Note-Taking App',
      description: 'Privacy-first note-taking with end-to-end encryption...',
      category: 'Tools',
    },
    progressPercent: 42,
    timeRemaining: 86400 * 12,
    successProbability: 68,
  },
  {
    id: 3n,
    creator: '0x3456789012345678901234567890123456789012',
    metadataURI: 'ipfs://QmMockCampaign3',
    fundingGoal: parseEther('20'),
    raisedAmount: parseEther('15'),
    deadline: BigInt(Math.floor(Date.now() / 1000) + 86400 * 2), // 2 days from now
    bonusType: 1, // Proportional
    bonusRate: 800n, // 8%
    minContribution: parseEther('0.2'),
    maxContribution: parseEther('10'),
    isActive: true,
    campaignContract: '0x3333333333333333333333333333333333333333',
    metadata: {
      ...mockCampaignMetadata,
      title: 'Gaming DAO Platform',
      description: 'Decentralized governance for gaming communities...',
      category: 'Gaming',
    },
    progressPercent: 75,
    timeRemaining: 86400 * 2,
    successProbability: 89,
  },
  {
    id: 4n,
    creator: '0x4567890123456789012345678901234567890123',
    metadataURI: 'ipfs://QmMockCampaign4',
    fundingGoal: parseEther('3'),
    raisedAmount: parseEther('1.2'),
    deadline: BigInt(Math.floor(Date.now() / 1000) + 86400 * 18), // 18 days from now
    bonusType: 1, // Proportional
    bonusRate: 2000n, // 20%
    minContribution: parseEther('0.01'),
    maxContribution: parseEther('1'),
    isActive: true,
    campaignContract: '0x4444444444444444444444444444444444444444',
    metadata: {
      ...mockCampaignMetadata,
      title: 'NFT Marketplace for Artists',
      description: 'Zero-fee marketplace for digital artists...',
      category: 'NFT',
    },
    progressPercent: 40,
    timeRemaining: 86400 * 18,
    successProbability: 71,
  },
];

export function CampaignGrid() {
  const { campaigns, filteredCampaigns, setCampaigns, loading } = useCampaignStore();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate loading campaigns
    const loadCampaigns = async () => {
      setIsLoading(true);
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setCampaigns(mockCampaigns);
      setIsLoading(false);
    };

    loadCampaigns();
  }, [setCampaigns]);

  if (isLoading || loading.campaigns) {
    return (
      <div className="space-y-6">
        {/* Loading skeleton */}
        {[...Array(6)].map((_, i) => (
          <div key={i} className="bg-white rounded-lg shadow p-6 animate-pulse">
            <div className="flex items-center space-x-4">
              <div className="w-24 h-24 bg-gray-200 rounded-lg"></div>
              <div className="flex-1 space-y-2">
                <div className="h-6 bg-gray-200 rounded w-3/4"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                <div className="h-4 bg-gray-200 rounded w-2/3"></div>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  const displayedCampaigns = filteredCampaigns();

  if (displayedCampaigns.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="mx-auto w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-4">
          <svg
            className="w-12 h-12 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">No campaigns found</h3>
        <p className="text-gray-600 mb-6">
          Try adjusting your filters or search terms to find more campaigns.
        </p>
        <button
          onClick={() => window.location.reload()}
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-blue-600 bg-blue-100 hover:bg-blue-200"
        >
          Refresh Campaigns
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Results count */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-700">
          Showing {displayedCampaigns.length} of {campaigns.size} campaigns
        </p>
      </div>

      {/* Campaign cards */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {displayedCampaigns.map((campaign) => (
          <CampaignCard
            key={campaign.id.toString()}
            campaign={campaign}
          />
        ))}
      </div>
    </div>
  );
}
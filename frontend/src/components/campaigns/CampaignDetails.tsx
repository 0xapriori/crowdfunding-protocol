'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  CalendarIcon,
  UserGroupIcon,
  CurrencyDollarIcon,
  SparklesIcon,
  ClockIcon,
  GlobeAltIcon,
} from '@heroicons/react/24/outline';
import { CampaignData } from '@/types/contracts';
import { ContributeModal } from './ContributeModal';
import { 
  formatCurrency, 
  formatTimeRemaining, 
  truncateAddress,
  getProgressColor,
  buildExplorerUrl
} from '@/lib/utils';
import { parseEther } from 'viem';
import { mockCampaignMetadata } from '@/lib/ipfs';

interface CampaignDetailsProps {
  campaignId: string;
}

// Mock campaign data - in real app this would come from the blockchain
const getMockCampaign = (id: string): CampaignData => ({
  id: BigInt(id),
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
});

export function CampaignDetails({ campaignId }: CampaignDetailsProps) {
  const router = useRouter();
  const [campaign, setCampaign] = useState<CampaignData | null>(null);
  const [loading, setLoading] = useState(true);
  const [showContributeModal, setShowContributeModal] = useState(false);

  useEffect(() => {
    // Simulate loading campaign data
    const loadCampaign = async () => {
      setLoading(true);
      await new Promise(resolve => setTimeout(resolve, 500));
      setCampaign(getMockCampaign(campaignId));
      setLoading(false);
    };

    loadCampaign();
  }, [campaignId]);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-3/4 mb-4"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2 mb-8"></div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <div className="h-64 bg-gray-200 rounded-lg mb-6"></div>
              <div className="space-y-4">
                <div className="h-4 bg-gray-200 rounded w-full"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              </div>
            </div>
            <div className="h-96 bg-gray-200 rounded-lg"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!campaign) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Campaign Not Found</h1>
          <p className="text-gray-600 mb-8">The campaign you're looking for doesn't exist.</p>
          <button
            onClick={() => router.push('/campaigns')}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
          >
            Back to Campaigns
          </button>
        </div>
      </div>
    );
  }

  const progressPercent = Number((campaign.raisedAmount * 100n) / campaign.fundingGoal);
  const bonusPercent = Number(campaign.bonusRate) / 100;
  const timeRemaining = campaign.timeRemaining || 0;

  return (
    <>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav className="mb-8">
          <ol className="flex items-center space-x-2 text-sm text-gray-500">
            <li>
              <button 
                onClick={() => router.push('/')}
                className="hover:text-gray-700"
              >
                Home
              </button>
            </li>
            <li>/</li>
            <li>
              <button 
                onClick={() => router.push('/campaigns')}
                className="hover:text-gray-700"
              >
                Campaigns
              </button>
            </li>
            <li>/</li>
            <li className="text-gray-900 font-medium">
              {campaign.metadata?.title || `Campaign #${campaign.id}`}
            </li>
          </ol>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Header */}
            <div className="mb-8">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h1 className="text-3xl font-bold text-gray-900 mb-2">
                    {campaign.metadata?.title || `Campaign #${campaign.id}`}
                  </h1>
                  <div className="flex items-center text-gray-600">
                    <span>by {truncateAddress(campaign.creator)}</span>
                    <span className="mx-2">•</span>
                    <span>{campaign.metadata?.category}</span>
                  </div>
                </div>
                
                {campaign.successProbability && (
                  <div className={`
                    inline-flex items-center px-3 py-1 rounded-full text-sm font-medium
                    ${campaign.successProbability > 80 ? 'bg-green-100 text-green-800' :
                      campaign.successProbability > 60 ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }
                  `}>
                    <SparklesIcon className="h-4 w-4 mr-1" />
                    {campaign.successProbability}% Success Probability
                  </div>
                )}
              </div>

              {/* Social links */}
              {campaign.metadata?.website && (
                <div className="flex items-center space-x-4 text-sm">
                  <a
                    href={campaign.metadata.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center text-blue-600 hover:text-blue-700"
                  >
                    <GlobeAltIcon className="h-4 w-4 mr-1" />
                    Website
                  </a>
                  {campaign.metadata.social?.twitter && (
                    <a
                      href={`https://twitter.com/${campaign.metadata.social.twitter.replace('@', '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-700"
                    >
                      Twitter
                    </a>
                  )}
                </div>
              )}
            </div>

            {/* Description */}
            <div className="bg-white rounded-lg shadow p-6 mb-8">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">About This Campaign</h2>
              {campaign.metadata?.description && (
                <div className="prose max-w-none text-gray-700">
                  {campaign.metadata.description.split('\n').map((paragraph, index) => (
                    <p key={index} className="mb-4 last:mb-0">
                      {paragraph}
                    </p>
                  ))}
                </div>
              )}
            </div>

            {/* Rewards */}
            {campaign.metadata?.rewards && campaign.metadata.rewards.length > 0 && (
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Reward Tiers</h2>
                <div className="space-y-4">
                  {campaign.metadata.rewards.map((reward) => (
                    <div key={reward.id} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-semibold text-gray-900">{reward.title}</h3>
                        <span className="text-lg font-bold text-blue-600">
                          {formatCurrency(reward.minimumContribution)}+ ETH
                        </span>
                      </div>
                      <p className="text-gray-600 mb-3">{reward.description}</p>
                      {reward.estimatedDelivery && (
                        <div className="flex items-center text-sm text-gray-500">
                          <CalendarIcon className="h-4 w-4 mr-1" />
                          Estimated delivery: {reward.estimatedDelivery}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Contribute Card */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="mb-6">
                <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
                  <span>{formatCurrency(campaign.raisedAmount)} raised</span>
                  <span>{progressPercent}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3 mb-4">
                  <div 
                    className={`h-3 rounded-full transition-all duration-300 ${getProgressColor(progressPercent)}`}
                    style={{ width: `${Math.min(progressPercent, 100)}%` }}
                  />
                </div>
                <div className="text-2xl font-bold text-gray-900 mb-1">
                  {formatCurrency(campaign.fundingGoal)} ETH Goal
                </div>
              </div>

              {/* Campaign Stats */}
              <div className="space-y-4 mb-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center text-gray-600">
                    <ClockIcon className="h-5 w-5 mr-2" />
                    <span>Time Remaining</span>
                  </div>
                  <span className="font-semibold">{formatTimeRemaining(timeRemaining)}</span>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center text-gray-600">
                    <CurrencyDollarIcon className="h-5 w-5 mr-2" />
                    <span>Bonus Rate</span>
                  </div>
                  <span className="font-semibold text-blue-600">{bonusPercent}%</span>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center text-gray-600">
                    <UserGroupIcon className="h-5 w-5 mr-2" />
                    <span>Backers</span>
                  </div>
                  <span className="font-semibold">23</span>
                </div>
              </div>

              {/* Value Proposition */}
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
                <div className="text-sm">
                  <div className="font-semibold text-green-900 mb-2">Your Outcome:</div>
                  <div className="space-y-1 text-green-800">
                    <div>✅ <strong>Success:</strong> Get chosen rewards</div>
                    <div>✅ <strong>Failure:</strong> Get contribution + {bonusPercent}% bonus</div>
                  </div>
                </div>
              </div>

              {/* Contribute Button */}
              <button
                onClick={() => setShowContributeModal(true)}
                className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
              >
                Contribute Now
              </button>

              <div className="mt-4 text-center">
                <a
                  href={buildExplorerUrl(campaign.campaignContract)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-gray-500 hover:text-gray-700"
                >
                  View Contract
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Contribute Modal */}
      {showContributeModal && (
        <ContributeModal
          campaign={campaign}
          onClose={() => setShowContributeModal(false)}
        />
      )}
    </>
  );
}
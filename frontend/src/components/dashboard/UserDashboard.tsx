'use client';

import { useState, useEffect } from 'react';
import { useAccount } from 'wagmi';
import { 
  CurrencyDollarIcon, 
  TrophyIcon, 
  FireIcon,
  ChartBarIcon,
  ClockIcon,
  CheckCircleIcon,
  XCircleIcon 
} from '@heroicons/react/24/outline';
import { useUserStore, useCampaignStore } from '@/store';
import { formatCurrency, formatTimeRemaining, truncateAddress } from '@/lib/utils';
import { parseEther } from 'viem';
import Link from 'next/link';
import { useUserData } from '@/hooks/useUserData';

// Mock user portfolio data
const mockPortfolioData = {
  totalInvested: parseEther('12.3'),
  activeContributions: 5,
  successfulCampaigns: 8,
  failedCampaigns: 2,
  totalReturns: parseEther('14.6'),
  roi: 18.7,
  claimableRefunds: parseEther('2.24'),
};

const mockContributions = [
  {
    campaignId: 1n,
    campaignTitle: 'DeFi Trading Bot Platform',
    amount: parseEther('2.0'),
    status: 'active',
    progress: 85,
    timeRemaining: 86400 * 5,
    bonusRate: 12,
    expectedOutcome: 'success',
  },
  {
    campaignId: 2n,
    campaignTitle: 'Decentralized Note-Taking App',
    amount: parseEther('0.8'),
    status: 'active',
    progress: 42,
    timeRemaining: 86400 * 12,
    bonusRate: 15,
    expectedOutcome: 'uncertain',
  },
  {
    campaignId: 3n,
    campaignTitle: 'Gaming DAO Platform',
    amount: parseEther('1.5'),
    status: 'successful',
    progress: 100,
    timeRemaining: 0,
    bonusRate: 8,
    expectedOutcome: 'success',
  },
  {
    campaignId: 4n,
    campaignTitle: 'NFT Marketplace for Artists',
    amount: parseEther('1.0'),
    status: 'failed',
    progress: 67,
    timeRemaining: 0,
    bonusRate: 20,
    expectedOutcome: 'bonus',
    claimableAmount: parseEther('1.2'),
  },
];

export function UserDashboard() {
  const { address, isConnected } = useAccount();
  const { portfolio: storePortfolio, updatePortfolio } = useUserStore();
  const { portfolio: realPortfolio, contributions, loading: userDataLoading, claimRefunds } = useUserData();
  const [loading, setLoading] = useState(true);

  // Use real data if available, otherwise fall back to store/mock data
  const portfolio = realPortfolio || storePortfolio;

  useEffect(() => {
    // Update loading state based on user data loading
    setLoading(userDataLoading);
    
    // If we have real portfolio data, update the store
    if (realPortfolio && !userDataLoading) {
      updatePortfolio(realPortfolio);
    } else if (!isConnected) {
      setLoading(false);
    }
  }, [isConnected, address, realPortfolio, userDataLoading, updatePortfolio]);

  if (!isConnected) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Dashboard</h1>
          <p className="text-lg text-gray-600 mb-8">
            Connect your wallet to view your crowdfunding portfolio and activity.
          </p>
          <div className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700">
            Connect Wallet
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-8"></div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 rounded-lg"></div>
            ))}
          </div>
          <div className="h-64 bg-gray-200 rounded-lg"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          Welcome back! 👋
        </h1>
        <p className="mt-2 text-gray-600">
          Connected as {truncateAddress(address || '')}
        </p>
      </div>

      {/* Portfolio Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <CurrencyDollarIcon className="h-8 w-8 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Invested</p>
              <p className="text-2xl font-semibold text-gray-900">
                {formatCurrency(portfolio.totalInvested)} ETH
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <ChartBarIcon className="h-8 w-8 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total ROI</p>
              <p className="text-2xl font-semibold text-green-600">
                +{portfolio.roi.toFixed(1)}%
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <FireIcon className="h-8 w-8 text-orange-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Active Campaigns</p>
              <p className="text-2xl font-semibold text-gray-900">
                {portfolio.activeContributions}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <TrophyIcon className="h-8 w-8 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Success Rate</p>
              <p className="text-2xl font-semibold text-gray-900">
                {portfolio.successfulCampaigns > 0 
                  ? Math.round((portfolio.successfulCampaigns / (portfolio.successfulCampaigns + portfolio.failedCampaigns)) * 100)
                  : 0}%
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Claimable Refunds Alert */}
      {portfolio.claimableRefunds > 0n && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <CheckCircleIcon className="h-6 w-6 text-green-600 mr-3" />
              <div>
                <h3 className="text-sm font-semibold text-green-900">
                  You have claimable refunds!
                </h3>
                <p className="text-sm text-green-800">
                  {formatCurrency(portfolio.claimableRefunds)} ETH available to claim from failed campaigns.
                </p>
              </div>
            </div>
            <button 
              onClick={claimRefunds}
              className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-700"
            >
              Claim Now
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Active Contributions */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg shadow">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">
                Your Contributions
              </h2>
            </div>
            <div className="divide-y divide-gray-200">
              {mockContributions.map((contribution) => (
                <div key={Number(contribution.campaignId)} className="p-6">
                  <div className="flex items-center justify-between mb-3">
                    <Link
                      href={`/campaigns/${contribution.campaignId}`}
                      className="text-lg font-medium text-gray-900 hover:text-blue-600"
                    >
                      {contribution.campaignTitle}
                    </Link>
                    <div className={`
                      inline-flex items-center px-2 py-1 rounded-full text-xs font-medium
                      ${contribution.status === 'active' ? 'bg-blue-100 text-blue-800' :
                        contribution.status === 'successful' ? 'bg-green-100 text-green-800' :
                        'bg-red-100 text-red-800'
                      }
                    `}>
                      {contribution.status === 'active' ? (
                        <>
                          <ClockIcon className="h-3 w-3 mr-1" />
                          Active
                        </>
                      ) : contribution.status === 'successful' ? (
                        <>
                          <CheckCircleIcon className="h-3 w-3 mr-1" />
                          Successful
                        </>
                      ) : (
                        <>
                          <XCircleIcon className="h-3 w-3 mr-1" />
                          Failed
                        </>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
                    <span>Your contribution: {formatCurrency(contribution.amount)} ETH</span>
                    <span>{contribution.bonusRate}% bonus rate</span>
                  </div>

                  {contribution.status === 'active' && (
                    <>
                      <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
                        <div 
                          className="bg-blue-600 h-2 rounded-full"
                          style={{ width: `${contribution.progress}%` }}
                        />
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">
                          {contribution.progress}% funded
                        </span>
                        <span className="text-gray-600">
                          {formatTimeRemaining(contribution.timeRemaining)}
                        </span>
                      </div>
                      <div className="mt-3">
                        <div className={`
                          text-sm px-3 py-1 rounded-full inline-flex items-center
                          ${contribution.expectedOutcome === 'success' ? 'bg-green-100 text-green-800' :
                            'bg-yellow-100 text-yellow-800'
                          }
                        `}>
                          {contribution.expectedOutcome === 'success' 
                            ? '🎯 Expected: Success (get rewards)'
                            : '⚠️ Uncertain (may get bonus refund)'
                          }
                        </div>
                      </div>
                    </>
                  )}

                  {contribution.status === 'successful' && (
                    <div className="mt-3 text-sm text-green-800 bg-green-50 rounded-lg p-3">
                      ✅ Campaign succeeded! Your rewards are being distributed.
                    </div>
                  )}

                  {contribution.status === 'failed' && (
                    <div className="mt-3">
                      <div className="text-sm text-blue-800 bg-blue-50 rounded-lg p-3">
                        💰 Bonus refund available: {formatCurrency(contribution.claimableAmount || 0n)} ETH
                      </div>
                      <button className="mt-2 w-full bg-blue-600 text-white py-2 px-4 rounded-lg text-sm font-medium hover:bg-blue-700">
                        Claim Refund
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Quick Stats */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Portfolio Summary
            </h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Successful:</span>
                <span className="font-medium text-green-600">
                  {portfolio.successfulCampaigns} campaigns
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Failed:</span>
                <span className="font-medium text-red-600">
                  {portfolio.failedCampaigns} campaigns
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Total Returns:</span>
                <span className="font-medium text-gray-900">
                  {formatCurrency(portfolio.totalReturns)} ETH
                </span>
              </div>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Recent Activity
            </h3>
            <div className="space-y-3">
              <div className="text-sm">
                <div className="font-medium text-gray-900">2 hours ago</div>
                <div className="text-gray-600">Contributed 0.5 ETH to "Gaming DAO"</div>
              </div>
              <div className="text-sm">
                <div className="font-medium text-gray-900">1 day ago</div>
                <div className="text-gray-600">Campaign "AI Art Generator" succeeded! 🎉</div>
              </div>
              <div className="text-sm">
                <div className="font-medium text-gray-900">3 days ago</div>
                <div className="text-gray-600">Claimed 1.15 ETH bonus from failed campaign</div>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Quick Actions
            </h3>
            <div className="space-y-3">
              <Link
                href="/campaigns"
                className="block w-full bg-blue-600 text-white text-center py-2 px-4 rounded-lg text-sm font-medium hover:bg-blue-700"
              >
                Discover Campaigns
              </Link>
              <Link
                href="/create"
                className="block w-full border border-gray-300 text-gray-700 text-center py-2 px-4 rounded-lg text-sm font-medium hover:bg-gray-50"
              >
                Create Campaign
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
'use client';

import Link from 'next/link';
import { CampaignData } from '@/types/contracts';
import { 
  formatCurrency, 
  formatTimeRemaining, 
  truncateAddress,
  getProgressColor 
} from '@/lib/utils';
import { 
  ClockIcon, 
  UserGroupIcon, 
  CurrencyDollarIcon,
  SparklesIcon 
} from '@heroicons/react/24/outline';

interface CampaignCardProps {
  campaign: CampaignData;
}

export function CampaignCard({ campaign }: CampaignCardProps) {
  const progressPercent = Number((campaign.raisedAmount * 100n) / campaign.fundingGoal);
  const timeRemaining = campaign.timeRemaining || 0;
  const bonusPercent = Number(campaign.bonusRate) / 100; // Convert from basis points

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow duration-200">
      <div className="p-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-900 mb-1 line-clamp-2">
              <Link 
                href={`/campaigns/${campaign.id}`}
                className="hover:text-blue-600 transition-colors"
              >
                {campaign.metadata?.title || `Campaign #${campaign.id}`}
              </Link>
            </h3>
            <div className="flex items-center text-sm text-gray-600">
              <span>by {truncateAddress(campaign.creator)}</span>
              {campaign.metadata?.category && (
                <>
                  <span className="mx-2">•</span>
                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                    {campaign.metadata.category}
                  </span>
                </>
              )}
            </div>
          </div>
          
          {/* Success probability badge */}
          {campaign.successProbability && (
            <div className="ml-4">
              <div className={`
                inline-flex items-center px-2 py-1 rounded-full text-xs font-medium
                ${campaign.successProbability > 80 ? 'bg-green-100 text-green-800' :
                  campaign.successProbability > 60 ? 'bg-yellow-100 text-yellow-800' :
                  'bg-red-100 text-red-800'
                }
              `}>
                <SparklesIcon className="h-3 w-3 mr-1" />
                {campaign.successProbability}% success
              </div>
            </div>
          )}
        </div>

        {/* Description */}
        {campaign.metadata?.description && (
          <p className="text-gray-600 text-sm mb-4 line-clamp-2">
            {campaign.metadata.description.split('\n')[0]}
          </p>
        )}

        {/* Progress Bar */}
        <div className="mb-4">
          <div className="flex items-center justify-between text-sm mb-2">
            <span className="text-gray-900 font-medium">
              {formatCurrency(campaign.raisedAmount)} / {formatCurrency(campaign.fundingGoal)} ETH
            </span>
            <span className="text-gray-600">{progressPercent}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className={`h-2 rounded-full transition-all duration-300 ${getProgressColor(progressPercent)}`}
              style={{ width: `${Math.min(progressPercent, 100)}%` }}
            />
          </div>
        </div>

        {/* Campaign stats */}
        <div className="grid grid-cols-3 gap-4 text-sm">
          <div className="flex items-center text-gray-600">
            <ClockIcon className="h-4 w-4 mr-1" />
            <span>{formatTimeRemaining(timeRemaining)}</span>
          </div>
          
          <div className="flex items-center text-gray-600">
            <CurrencyDollarIcon className="h-4 w-4 mr-1" />
            <span className="font-medium text-blue-600">{bonusPercent}% bonus</span>
          </div>
          
          <div className="flex items-center text-gray-600">
            <UserGroupIcon className="h-4 w-4 mr-1" />
            <span>23 backers</span>
          </div>
        </div>

        {/* Action buttons */}
        <div className="mt-6 flex space-x-3">
          <Link
            href={`/campaigns/${campaign.id}`}
            className="flex-1 bg-blue-600 text-white text-center py-2 px-4 rounded-lg font-medium hover:bg-blue-700 transition-colors"
          >
            View Details
          </Link>
          <button
            className="flex-shrink-0 border border-gray-300 text-gray-700 py-2 px-4 rounded-lg font-medium hover:bg-gray-50 transition-colors"
            onClick={() => {
              // Quick contribute modal
              console.log('Quick contribute to campaign', campaign.id);
            }}
          >
            Quick Contribute
          </button>
        </div>

        {/* Value proposition reminder */}
        <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
          <div className="flex items-center text-xs text-green-800">
            <SparklesIcon className="h-4 w-4 mr-1 text-green-600" />
            <div>
              <strong>Win-Win:</strong> Get rewards if successful, or{' '}
              <strong>{formatCurrency((campaign.raisedAmount * campaign.bonusRate) / 10000n)} ETH bonus</strong> if it fails!
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
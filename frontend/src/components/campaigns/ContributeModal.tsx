'use client';

import { Fragment, useState } from 'react';
import { Dialog, Transition, RadioGroup } from '@headlessui/react';
import { XMarkIcon, CheckCircleIcon } from '@heroicons/react/24/outline';
import { useAccount } from 'wagmi';
import { CampaignData } from '@/types/contracts';
import { formatCurrency, parseEtherSafe, formatEtherSafe } from '@/lib/utils';
import { useAppStore } from '@/store';
import { useCampaignActions } from '@/hooks/useCampaignActions';

interface ContributeModalProps {
  campaign: CampaignData;
  onClose: () => void;
}

export function ContributeModal({ campaign, onClose }: ContributeModalProps) {
  const { address, isConnected } = useAccount();
  const { addNotification } = useAppStore();
  const { contribute, loading: contractLoading } = useCampaignActions();
  
  const [contributionAmount, setContributionAmount] = useState('1.0');
  const [selectedRewardTier, setSelectedRewardTier] = useState<number | null>(null);
  const [isContributing, setIsContributing] = useState(false);

  const bonusPercent = Number(campaign.bonusRate) / 100;
  const parsedAmount = parseEtherSafe(contributionAmount);
  const bonusAmount = parsedAmount ? (parsedAmount * campaign.bonusRate) / 10000n : 0n;
  const totalRefund = parsedAmount ? parsedAmount + bonusAmount : 0n;

  const handleContribute = async () => {
    if (!isConnected || !parsedAmount) {
      addNotification({
        type: 'error',
        title: 'Cannot Contribute',
        message: 'Please connect your wallet and enter a valid amount.',
      });
      return;
    }

    setIsContributing(true);
    
    try {
      const success = await contribute({
        campaignId: campaign.id,
        amount: parsedAmount,
        rewardTier: selectedRewardTier ? BigInt(selectedRewardTier) : undefined,
      });
      
      if (success) {
        onClose();
      }
    } catch (error) {
      console.error('Contribution error:', error);
      // Error handling is done in the hook
    } finally {
      setIsContributing(false);
    }
  };

  const rewardTiers = campaign.metadata?.rewards || [];
  const eligibleTiers = rewardTiers.filter(
    tier => parsedAmount && parsedAmount >= tier.minimumContribution
  );

  return (
    <Transition appear show as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={onClose}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black bg-opacity-25" />
        </Transition.Child>

        <div className="fixed inset-0 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4 text-center">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <Dialog.Panel className="w-full max-w-md transform overflow-hidden rounded-2xl bg-white p-6 text-left align-middle shadow-xl transition-all">
                <div className="flex items-center justify-between mb-6">
                  <Dialog.Title as="h3" className="text-lg font-semibold text-gray-900">
                    Contribute to Campaign
                  </Dialog.Title>
                  <button
                    onClick={onClose}
                    className="rounded-md text-gray-400 hover:text-gray-500 focus:outline-none"
                  >
                    <XMarkIcon className="h-6 w-6" />
                  </button>
                </div>

                <div className="space-y-6">
                  {/* Amount Input */}
                  <div>
                    <label htmlFor="amount" className="block text-sm font-medium text-gray-900 mb-2">
                      Contribution Amount
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        id="amount"
                        value={contributionAmount}
                        onChange={(e) => setContributionAmount(e.target.value)}
                        placeholder="0.0"
                        className="w-full rounded-lg border-gray-300 pr-12 focus:border-blue-500 focus:ring-blue-500"
                      />
                      <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                        <span className="text-gray-500 sm:text-sm">ETH</span>
                      </div>
                    </div>
                    {parsedAmount && (
                      <div className="mt-2 text-sm text-gray-600">
                        Min: {formatEtherSafe(campaign.minContribution)} ETH
                        {campaign.maxContribution > 0n && (
                          <span> • Max: {formatEtherSafe(campaign.maxContribution)} ETH</span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Outcome Preview */}
                  {parsedAmount && parsedAmount > 0n && (
                    <div className="bg-gray-50 rounded-lg p-4">
                      <h4 className="text-sm font-medium text-gray-900 mb-3">Your Outcome</h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center justify-between">
                          <span className="text-green-700">✅ If successful:</span>
                          <span className="font-medium">Get rewards</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-green-700">✅ If fails:</span>
                          <span className="font-medium">
                            {formatCurrency(totalRefund)} ETH (+{bonusPercent}% bonus)
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Reward Tiers */}
                  {eligibleTiers.length > 0 && (
                    <div>
                      <label className="block text-sm font-medium text-gray-900 mb-3">
                        Choose Reward Tier (Optional)
                      </label>
                      <RadioGroup value={selectedRewardTier} onChange={setSelectedRewardTier}>
                        <div className="space-y-2">
                          <RadioGroup.Option value={null}>
                            {({ checked }) => (
                              <div className={`
                                relative rounded-lg border p-3 cursor-pointer focus:outline-none
                                ${checked ? 'border-blue-500 bg-blue-50' : 'border-gray-300'}
                              `}>
                                <div className="flex items-center">
                                  <div className={`
                                    h-4 w-4 rounded-full border-2 flex items-center justify-center
                                    ${checked ? 'border-blue-500 bg-blue-500' : 'border-gray-300'}
                                  `}>
                                    {checked && (
                                      <CheckCircleIcon className="h-3 w-3 text-white" />
                                    )}
                                  </div>
                                  <div className="ml-3">
                                    <div className="text-sm font-medium text-gray-900">
                                      No rewards
                                    </div>
                                    <div className="text-sm text-gray-600">
                                      Just supporting the project
                                    </div>
                                  </div>
                                </div>
                              </div>
                            )}
                          </RadioGroup.Option>

                          {eligibleTiers.map((tier) => (
                            <RadioGroup.Option key={tier.id} value={tier.id}>
                              {({ checked }) => (
                                <div className={`
                                  relative rounded-lg border p-3 cursor-pointer focus:outline-none
                                  ${checked ? 'border-blue-500 bg-blue-50' : 'border-gray-300'}
                                `}>
                                  <div className="flex items-center">
                                    <div className={`
                                      h-4 w-4 rounded-full border-2 flex items-center justify-center
                                      ${checked ? 'border-blue-500 bg-blue-500' : 'border-gray-300'}
                                    `}>
                                      {checked && (
                                        <CheckCircleIcon className="h-3 w-3 text-white" />
                                      )}
                                    </div>
                                    <div className="ml-3 flex-1">
                                      <div className="flex items-center justify-between">
                                        <div className="text-sm font-medium text-gray-900">
                                          {tier.title}
                                        </div>
                                        <div className="text-sm text-blue-600 font-medium">
                                          {formatCurrency(tier.minimumContribution)}+ ETH
                                        </div>
                                      </div>
                                      <div className="text-sm text-gray-600">
                                        {tier.description}
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              )}
                            </RadioGroup.Option>
                          ))}
                        </div>
                      </RadioGroup>
                    </div>
                  )}

                  {/* Connection Status */}
                  {!isConnected && (
                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                      <p className="text-sm text-yellow-800">
                        Please connect your wallet to contribute to this campaign.
                      </p>
                    </div>
                  )}

                  {/* Action Button */}
                  <button
                    onClick={handleContribute}
                    disabled={!isConnected || !parsedAmount || parsedAmount <= 0n || isContributing}
                    className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                  >
                    {isContributing ? (
                      <div className="flex items-center justify-center">
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                        Contributing...
                      </div>
                    ) : !isConnected ? (
                      'Connect Wallet'
                    ) : (
                      `Contribute ${contributionAmount} ETH`
                    )}
                  </button>

                  {/* Fine print */}
                  <div className="text-xs text-gray-500 text-center">
                    🔒 Smart contract guaranteed: You always profit, either through rewards or bonus refunds.
                  </div>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
}
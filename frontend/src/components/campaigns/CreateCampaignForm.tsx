'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAccount } from 'wagmi';
import { 
  InformationCircleIcon,
  PhotoIcon,
  PlusIcon,
  TrashIcon 
} from '@heroicons/react/24/outline';
import { useAppStore } from '@/store';
import { CAMPAIGN_CATEGORIES, parseEtherSafe, formatCurrency, validateCampaignForm } from '@/lib/utils';
import { BonusType } from '@/types/contracts';
import { useCampaignActions } from '@/hooks/useCampaignActions';

interface RewardTier {
  title: string;
  description: string;
  minimumContribution: string;
  maxBackers?: string;
  estimatedDelivery?: string;
}

export function CreateCampaignForm() {
  const router = useRouter();
  const { address, isConnected } = useAccount();
  const { addNotification } = useAppStore();
  const { createCampaign, loading: contractLoading } = useCampaignActions();

  const [currentStep, setCurrentStep] = useState(1);
  const totalSteps = 4;

  // Form data
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'DeFi',
    fundingGoal: '',
    deadline: '',
    bonusType: BonusType.Proportional,
    bonusRate: '',
    minContribution: '0.1',
    maxContribution: '',
    autoContribution: '',
    website: '',
    twitter: '',
    discord: '',
    telegram: '',
  });

  const [rewardTiers, setRewardTiers] = useState<RewardTier[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const updateFormData = (field: string, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const addRewardTier = () => {
    setRewardTiers(prev => [...prev, {
      title: '',
      description: '',
      minimumContribution: '',
      estimatedDelivery: '',
    }]);
  };

  const updateRewardTier = (index: number, field: string, value: string) => {
    setRewardTiers(prev => prev.map((tier, i) => 
      i === index ? { ...tier, [field]: value } : tier
    ));
  };

  const removeRewardTier = (index: number) => {
    setRewardTiers(prev => prev.filter((_, i) => i !== index));
  };

  const calculateBonusPool = () => {
    const fundingGoal = parseEtherSafe(formData.fundingGoal);
    const bonusRate = parseFloat(formData.bonusRate) || 0;
    
    if (!fundingGoal || bonusRate === 0) return null;
    
    // For proportional bonus, calculate expected payout
    const expectedBonus = (fundingGoal * BigInt(Math.floor(bonusRate * 100))) / 10000n;
    return expectedBonus;
  };

  const handleSubmit = async () => {
    if (!isConnected) {
      addNotification({
        type: 'error',
        title: 'Wallet Not Connected',
        message: 'Please connect your wallet to create a campaign.',
      });
      return;
    }

    // Validate form
    const validationErrors = validateCampaignForm({
      title: formData.title,
      description: formData.description,
      fundingGoal: parseEtherSafe(formData.fundingGoal) || 0n,
      deadline: BigInt(new Date(formData.deadline).getTime() / 1000),
      bonusRate: BigInt(Math.floor((parseFloat(formData.bonusRate) || 0) * 100)),
      minContribution: parseEtherSafe(formData.minContribution) || 0n,
      maxContribution: parseEtherSafe(formData.maxContribution) || 0n,
    });

    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);
    
    try {
      // Prepare campaign parameters
      const campaignParams = {
        title: formData.title,
        description: formData.description,
        category: formData.category,
        fundingGoal: parseEtherSafe(formData.fundingGoal) || 0n,
        deadline: BigInt(new Date(formData.deadline).getTime() / 1000),
        bonusType: formData.bonusType,
        bonusRate: BigInt(Math.floor((parseFloat(formData.bonusRate) || 0) * 100)), // Convert to basis points
        minContribution: parseEtherSafe(formData.minContribution) || 0n,
        maxContribution: parseEtherSafe(formData.maxContribution) || 0n,
        autoContribution: parseEtherSafe(formData.autoContribution) || 0n,
        website: formData.website,
        social: {
          twitter: formData.twitter,
          discord: formData.discord,
          telegram: formData.telegram,
        },
        rewards: rewardTiers.map((tier, index) => ({
          id: index,
          title: tier.title,
          description: tier.description,
          minimumContribution: parseEtherSafe(tier.minimumContribution) || 0n,
          maxBackers: tier.maxBackers ? parseInt(tier.maxBackers) : undefined,
          estimatedDelivery: tier.estimatedDelivery,
        })),
      };

      // Create campaign using real contract
      const campaignId = await createCampaign(campaignParams);
      
      if (campaignId) {
        // Redirect to the new campaign page
        router.push(`/campaigns/${campaignId}`);
      }
    } catch (error) {
      console.error('Campaign creation error:', error);
      // Error handling is done in the hook
    } finally {
      setIsSubmitting(false);
    }
  };

  const bonusPool = calculateBonusPool();

  return (
    <div className="bg-white shadow rounded-lg">
      {/* Progress bar */}
      <div className="px-6 py-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">
            Step {currentStep} of {totalSteps}
          </h2>
          <div className="flex space-x-2">
            {[...Array(totalSteps)].map((_, i) => (
              <div
                key={i}
                className={`w-3 h-3 rounded-full ${
                  i + 1 <= currentStep ? 'bg-blue-600' : 'bg-gray-300'
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="p-6">
        {/* Step 1: Basic Information */}
        {currentStep === 1 && (
          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">
                Basic Information
              </h3>
            </div>

            <div>
              <label htmlFor="title" className="block text-sm font-medium text-gray-900 mb-2">
                Campaign Title *
              </label>
              <input
                type="text"
                id="title"
                value={formData.title}
                onChange={(e) => updateFormData('title', e.target.value)}
                placeholder="Enter a compelling title for your campaign"
                className="w-full rounded-lg border-gray-300 focus:border-blue-500 focus:ring-blue-500"
              />
            </div>

            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-900 mb-2">
                Description *
              </label>
              <textarea
                id="description"
                rows={6}
                value={formData.description}
                onChange={(e) => updateFormData('description', e.target.value)}
                placeholder="Describe your project, goals, and what makes it special..."
                className="w-full rounded-lg border-gray-300 focus:border-blue-500 focus:ring-blue-500"
              />
              <p className="mt-2 text-sm text-gray-600">
                Supports Markdown formatting. Be clear about your project goals and timeline.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="category" className="block text-sm font-medium text-gray-900 mb-2">
                  Category *
                </label>
                <select
                  id="category"
                  value={formData.category}
                  onChange={(e) => updateFormData('category', e.target.value)}
                  className="w-full rounded-lg border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                >
                  {CAMPAIGN_CATEGORIES.map(category => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="website" className="block text-sm font-medium text-gray-900 mb-2">
                  Website (Optional)
                </label>
                <input
                  type="url"
                  id="website"
                  value={formData.website}
                  onChange={(e) => updateFormData('website', e.target.value)}
                  placeholder="https://your-project.com"
                  className="w-full rounded-lg border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Funding & Timeline */}
        {currentStep === 2 && (
          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">
                Funding & Timeline
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="fundingGoal" className="block text-sm font-medium text-gray-900 mb-2">
                  Funding Goal (ETH) *
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  id="fundingGoal"
                  value={formData.fundingGoal}
                  onChange={(e) => updateFormData('fundingGoal', e.target.value)}
                  placeholder="10"
                  className="w-full rounded-lg border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                />
                <p className="mt-1 text-sm text-gray-600">
                  💡 Realistic goals have higher success rates
                </p>
              </div>

              <div>
                <label htmlFor="deadline" className="block text-sm font-medium text-gray-900 mb-2">
                  Campaign Deadline *
                </label>
                <input
                  type="date"
                  id="deadline"
                  value={formData.deadline}
                  onChange={(e) => updateFormData('deadline', e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                  className="w-full rounded-lg border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                />
                <p className="mt-1 text-sm text-gray-600">
                  💡 Recommended: 14-60 days
                </p>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">
                Bonus Type *
                <InformationCircleIcon className="inline h-4 w-4 ml-1 text-gray-400" />
              </label>
              <div className="space-y-3">
                <label className="flex items-start">
                  <input
                    type="radio"
                    name="bonusType"
                    value={BonusType.Proportional}
                    checked={formData.bonusType === BonusType.Proportional}
                    onChange={(e) => updateFormData('bonusType', parseInt(e.target.value))}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 mt-1"
                  />
                  <div className="ml-3">
                    <div className="text-sm font-medium text-gray-900">Proportional (Recommended)</div>
                    <div className="text-sm text-gray-600">Bonus is a percentage of each contribution</div>
                  </div>
                </label>
                
                <label className="flex items-start">
                  <input
                    type="radio"
                    name="bonusType"
                    value={BonusType.Fixed}
                    checked={formData.bonusType === BonusType.Fixed}
                    onChange={(e) => updateFormData('bonusType', parseInt(e.target.value))}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 mt-1"
                  />
                  <div className="ml-3">
                    <div className="text-sm font-medium text-gray-900">Fixed</div>
                    <div className="text-sm text-gray-600">Same bonus amount for everyone</div>
                  </div>
                </label>
              </div>
            </div>

            <div>
              <label htmlFor="bonusRate" className="block text-sm font-medium text-gray-900 mb-2">
                Bonus Rate *
              </label>
              <div className="flex items-center space-x-2">
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="100"
                  id="bonusRate"
                  value={formData.bonusRate}
                  onChange={(e) => updateFormData('bonusRate', e.target.value)}
                  placeholder="12"
                  className="flex-1 rounded-lg border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                />
                <span className="text-gray-600">%</span>
              </div>
              <p className="mt-1 text-sm text-gray-600">
                💡 Higher rates attract more backers but cost more
              </p>
            </div>

            {/* Bonus Pool Calculation */}
            {bonusPool && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h4 className="text-sm font-semibold text-blue-900 mb-2">📊 Bonus Pool Calculation</h4>
                <div className="text-sm text-blue-800">
                  <div>Expected bonus payout: ~{formatCurrency(bonusPool)} ETH (if campaign fails)</div>
                  <div className="mt-1">💰 You'll need to deposit {formatCurrency(bonusPool)} ETH as bonus guarantee</div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Step 3: Reward Tiers */}
        {currentStep === 3 && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-semibold text-gray-900">
                Reward Tiers (Optional)
              </h3>
              <button
                onClick={addRewardTier}
                className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
              >
                <PlusIcon className="h-4 w-4 mr-1" />
                Add Tier
              </button>
            </div>

            <p className="text-gray-600">
              Reward tiers encourage higher contributions. Backers can choose which tier they want when contributing.
            </p>

            {rewardTiers.length === 0 ? (
              <div className="text-center py-8 border-2 border-dashed border-gray-300 rounded-lg">
                <PhotoIcon className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No reward tiers yet</h3>
                <p className="mt-1 text-sm text-gray-500">
                  Add reward tiers to incentivize larger contributions.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {rewardTiers.map((tier, index) => (
                  <div key={index} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="text-lg font-medium text-gray-900">Tier {index + 1}</h4>
                      <button
                        onClick={() => removeRewardTier(index)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <TrashIcon className="h-5 w-5" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-900 mb-1">
                          Tier Title
                        </label>
                        <input
                          type="text"
                          value={tier.title}
                          onChange={(e) => updateRewardTier(index, 'title', e.target.value)}
                          placeholder="e.g., Basic Access"
                          className="w-full rounded-md border-gray-300 focus:border-blue-500 focus:ring-blue-500 text-sm"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-900 mb-1">
                          Minimum Contribution (ETH)
                        </label>
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          value={tier.minimumContribution}
                          onChange={(e) => updateRewardTier(index, 'minimumContribution', e.target.value)}
                          placeholder="0.5"
                          className="w-full rounded-md border-gray-300 focus:border-blue-500 focus:ring-blue-500 text-sm"
                        />
                      </div>
                    </div>

                    <div className="mt-4">
                      <label className="block text-sm font-medium text-gray-900 mb-1">
                        Reward Description
                      </label>
                      <textarea
                        rows={3}
                        value={tier.description}
                        onChange={(e) => updateRewardTier(index, 'description', e.target.value)}
                        placeholder="Describe what backers get with this tier..."
                        className="w-full rounded-md border-gray-300 focus:border-blue-500 focus:ring-blue-500 text-sm"
                      />
                    </div>

                    <div className="mt-4">
                      <label className="block text-sm font-medium text-gray-900 mb-1">
                        Estimated Delivery (Optional)
                      </label>
                      <input
                        type="text"
                        value={tier.estimatedDelivery || ''}
                        onChange={(e) => updateRewardTier(index, 'estimatedDelivery', e.target.value)}
                        placeholder="e.g., Q2 2025"
                        className="w-full rounded-md border-gray-300 focus:border-blue-500 focus:ring-blue-500 text-sm"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Step 4: Review & Launch */}
        {currentStep === 4 && (
          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">
                Review & Launch
              </h3>
            </div>

            <div className="bg-gray-50 rounded-lg p-6">
              <h4 className="text-lg font-semibold text-gray-900 mb-4">📋 Campaign Summary</h4>
              
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Title:</span>
                  <span className="font-medium">{formData.title}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Category:</span>
                  <span className="font-medium">{formData.category}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Funding Goal:</span>
                  <span className="font-medium">{formData.fundingGoal} ETH</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Bonus Rate:</span>
                  <span className="font-medium">{formData.bonusRate}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Deadline:</span>
                  <span className="font-medium">{formData.deadline}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Reward Tiers:</span>
                  <span className="font-medium">{rewardTiers.length} tiers</span>
                </div>
              </div>
            </div>

            {bonusPool && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <h4 className="text-sm font-semibold text-yellow-900 mb-2">💰 Required Deposits</h4>
                <div className="text-sm text-yellow-800">
                  <div>• Bonus pool: {formatCurrency(bonusPool)} ETH</div>
                  {formData.autoContribution && (
                    <div>• Auto-contribution: {formData.autoContribution} ETH</div>
                  )}
                  <div className="font-semibold mt-2">
                    Total required: {formatCurrency(bonusPool + (parseEtherSafe(formData.autoContribution) || 0n))} ETH
                  </div>
                </div>
              </div>
            )}

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h4 className="text-sm font-semibold text-blue-900 mb-2">⚠️ Important Notes</h4>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• Campaign cannot be modified after launch</li>
                <li>• Bonus pool will be locked until campaign ends</li>
                <li>• You can add updates and comments after launch</li>
                <li>• Failed campaigns automatically refund with bonuses</li>
              </ul>
            </div>

            {/* Connection check */}
            {!isConnected && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <p className="text-sm text-red-800">
                  ❌ Please connect your wallet to create the campaign.
                </p>
              </div>
            )}

            {/* Validation errors */}
            {errors.length > 0 && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <h4 className="text-sm font-semibold text-red-900 mb-2">Please fix the following errors:</h4>
                <ul className="text-sm text-red-800 space-y-1">
                  {errors.map((error, index) => (
                    <li key={index}>• {error}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* Navigation buttons */}
        <div className="flex justify-between pt-6">
          <button
            onClick={() => setCurrentStep(Math.max(1, currentStep - 1))}
            disabled={currentStep === 1}
            className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:bg-gray-100 disabled:text-gray-400"
          >
            Previous
          </button>

          {currentStep < totalSteps ? (
            <button
              onClick={() => setCurrentStep(Math.min(totalSteps, currentStep + 1))}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700"
            >
              Next
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={!isConnected || isSubmitting}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <div className="flex items-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Creating...
                </div>
              ) : (
                '🚀 Launch Campaign'
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
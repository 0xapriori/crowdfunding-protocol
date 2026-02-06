'use client';

import { useEffect, useState } from 'react';
import { useAccount } from 'wagmi';
import { 
  PlayIcon, 
  PauseIcon, 
  CheckCircleIcon, 
  ExclamationTriangleIcon,
  ClockIcon 
} from '@heroicons/react/24/outline';
import { CampaignData } from '@/types/contracts';
import { useAppStore, useCampaignStore } from '@/store';

interface ConditionalIntent {
  id: string;
  name: string;
  conditions: IntentCondition[];
  action: {
    type: 'contribute' | 'withdraw';
    amount: string;
    campaignFilter?: CampaignFilter;
  };
  isActive: boolean;
}

interface IntentCondition {
  id: string;
  type: 'threshold' | 'identity' | 'category' | 'bonusRate' | 'timeRemaining' | 'creator';
  operator: 'gte' | 'lte' | 'eq' | 'contains' | 'not_contains';
  value: string;
  description: string;
}

interface CampaignFilter {
  categories?: string[];
  minBonusRate?: number;
  maxRisk?: 'low' | 'medium' | 'high';
  verifiedCreatorsOnly?: boolean;
}

interface IntentExecutorProps {
  intents: ConditionalIntent[];
  onIntentExecuted: (intentId: string, campaignId: bigint, success: boolean) => void;
}

export function IntentExecutor({ intents, onIntentExecuted }: IntentExecutorProps) {
  const { address, isConnected } = useAccount();
  const { addNotification } = useAppStore();
  const { activeCampaigns } = useCampaignStore();
  
  const [isMonitoring, setIsMonitoring] = useState(false);
  const [lastCheckTime, setLastCheckTime] = useState<Date | null>(null);
  const [executionHistory, setExecutionHistory] = useState<{
    intentId: string;
    campaignId: bigint;
    timestamp: Date;
    success: boolean;
    amount: string;
  }[]>([]);

  // Check if a condition matches a campaign
  const checkCondition = (condition: IntentCondition, campaign: CampaignData): boolean => {
    const { type, operator, value } = condition;
    
    switch (type) {
      case 'threshold':
        const fundingPercent = Number(campaign.raisedAmount) * 100 / Number(campaign.fundingGoal);
        const thresholdValue = parseFloat(value);
        if (operator === 'gte') return fundingPercent >= thresholdValue;
        if (operator === 'lte') return fundingPercent <= thresholdValue;
        return false;

      case 'bonusRate':
        const bonusPercent = Number(campaign.bonusRate) / 100;
        const bonusValue = parseFloat(value);
        if (operator === 'gte') return bonusPercent >= bonusValue;
        if (operator === 'lte') return bonusPercent <= bonusValue;
        return false;

      case 'timeRemaining':
        const hoursRemaining = (Number(campaign.deadline) * 1000 - Date.now()) / (1000 * 60 * 60);
        const timeValue = parseFloat(value);
        if (operator === 'gte') return hoursRemaining >= timeValue;
        if (operator === 'lte') return hoursRemaining <= timeValue;
        return false;

      case 'category':
        const category = campaign.metadata?.category || '';
        if (operator === 'eq') return category.toLowerCase() === value.toLowerCase();
        if (operator === 'contains') return category.toLowerCase().includes(value.toLowerCase());
        return false;

      case 'creator':
        const creator = campaign.creator.toLowerCase();
        const targetCreator = value.toLowerCase();
        if (operator === 'eq') return creator === targetCreator;
        if (operator === 'not_contains') return creator !== targetCreator;
        return false;

      case 'identity':
        // This would require checking campaign contributors - simplified for demo
        // In real implementation, would query contributor list from contract
        return false;

      default:
        return false;
    }
  };

  // Check if all conditions of an intent are met
  const checkIntent = (intent: ConditionalIntent, campaign: CampaignData): boolean => {
    return intent.conditions.every(condition => checkCondition(condition, campaign));
  };

  // Execute an intent action
  const executeIntent = async (intent: ConditionalIntent, campaign: CampaignData): Promise<boolean> => {
    try {
      // Simulate contract interaction
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const execution = {
        intentId: intent.id,
        campaignId: campaign.id,
        timestamp: new Date(),
        success: true,
        amount: intent.action.amount
      };
      
      setExecutionHistory(prev => [execution, ...prev.slice(0, 9)]);
      
      addNotification({
        type: 'success',
        title: 'Intent Executed',
        message: `"${intent.name}" successfully ${intent.action.type}d ${intent.action.amount} ETH to campaign.`,
      });
      
      onIntentExecuted(intent.id, campaign.id, true);
      return true;
    } catch (error) {
      const execution = {
        intentId: intent.id,
        campaignId: campaign.id,
        timestamp: new Date(),
        success: false,
        amount: intent.action.amount
      };
      
      setExecutionHistory(prev => [execution, ...prev.slice(0, 9)]);
      
      addNotification({
        type: 'error',
        title: 'Intent Failed',
        message: `Failed to execute "${intent.name}". Please check your wallet.`,
      });
      
      onIntentExecuted(intent.id, campaign.id, false);
      return false;
    }
  };

  // Monitor campaigns and execute matching intents
  const monitorIntents = async () => {
    if (!isConnected || !isMonitoring) return;

    const activeIntents = intents.filter(intent => intent.isActive);
    let executedCount = 0;

    // Get active campaigns from the store
    const campaignList = activeCampaigns();

    for (const campaign of campaignList) {

      for (const intent of activeIntents) {
        if (checkIntent(intent, campaign)) {
          // Check if this intent was already executed for this campaign
          const alreadyExecuted = executionHistory.some(
            exec => exec.intentId === intent.id && exec.campaignId === campaign.id
          );
          
          if (!alreadyExecuted) {
            await executeIntent(intent, campaign);
            executedCount++;
            
            // Add delay between executions to avoid spam
            if (executedCount < activeIntents.length) {
              await new Promise(resolve => setTimeout(resolve, 1000));
            }
          }
        }
      }
    }

    setLastCheckTime(new Date());
  };

  // Monitor every 30 seconds when active
  useEffect(() => {
    if (!isMonitoring) return;

    const interval = setInterval(monitorIntents, 30000);
    monitorIntents(); // Run immediately

    return () => clearInterval(interval);
  }, [isMonitoring, intents, activeCampaigns, isConnected]);

  const activeIntentCount = intents.filter(i => i.isActive).length;
  const recentExecutions = executionHistory.slice(0, 5);

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900">
          Intent Monitor
        </h3>
        
        <button
          onClick={() => setIsMonitoring(!isMonitoring)}
          disabled={!isConnected || activeIntentCount === 0}
          className={`
            inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md
            ${isMonitoring
              ? 'text-white bg-red-600 hover:bg-red-700'
              : 'text-white bg-green-600 hover:bg-green-700'
            }
            disabled:bg-gray-300 disabled:cursor-not-allowed
          `}
        >
          {isMonitoring ? (
            <>
              <PauseIcon className="h-4 w-4 mr-2" />
              Pause Monitor
            </>
          ) : (
            <>
              <PlayIcon className="h-4 w-4 mr-2" />
              Start Monitor
            </>
          )}
        </button>
      </div>

      {/* Status */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-gray-50 rounded-lg p-4">
          <div className="flex items-center">
            <div className={`
              w-3 h-3 rounded-full mr-3
              ${isMonitoring ? 'bg-green-500' : 'bg-gray-400'}
            `} />
            <div>
              <p className="text-sm font-medium text-gray-900">
                {isMonitoring ? 'Monitoring' : 'Stopped'}
              </p>
              <p className="text-xs text-gray-600">
                {activeIntentCount} active intent{activeIntentCount !== 1 ? 's' : ''}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-gray-50 rounded-lg p-4">
          <div className="flex items-center">
            <ClockIcon className="h-5 w-5 text-gray-400 mr-3" />
            <div>
              <p className="text-sm font-medium text-gray-900">
                Last Check
              </p>
              <p className="text-xs text-gray-600">
                {lastCheckTime 
                  ? lastCheckTime.toLocaleTimeString()
                  : 'Never'
                }
              </p>
            </div>
          </div>
        </div>

        <div className="bg-gray-50 rounded-lg p-4">
          <div className="flex items-center">
            <CheckCircleIcon className="h-5 w-5 text-green-500 mr-3" />
            <div>
              <p className="text-sm font-medium text-gray-900">
                Executions
              </p>
              <p className="text-xs text-gray-600">
                {executionHistory.length} total
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Executions */}
      {recentExecutions.length > 0 && (
        <div>
          <h4 className="text-sm font-medium text-gray-900 mb-3">
            Recent Executions
          </h4>
          <div className="space-y-3">
            {recentExecutions.map((execution, index) => {
              const intent = intents.find(i => i.id === execution.intentId);
              const campaign = activeCampaigns().find(c => c.id === execution.campaignId);
              
              return (
                <div key={index} className="flex items-center justify-between text-sm">
                  <div className="flex items-center">
                    {execution.success ? (
                      <CheckCircleIcon className="h-4 w-4 text-green-500 mr-2" />
                    ) : (
                      <ExclamationTriangleIcon className="h-4 w-4 text-red-500 mr-2" />
                    )}
                    <span className="text-gray-900">
                      {intent?.name || 'Unknown Intent'}
                    </span>
                  </div>
                  <div className="text-right">
                    <div className="text-gray-900">
                      {execution.amount} ETH
                    </div>
                    <div className="text-xs text-gray-500">
                      {execution.timestamp.toLocaleTimeString()}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Empty State */}
      {!isConnected && (
        <div className="text-center py-8">
          <ClockIcon className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          <p className="text-gray-600">
            Connect your wallet to start monitoring intents.
          </p>
        </div>
      )}

      {isConnected && activeIntentCount === 0 && (
        <div className="text-center py-8">
          <ClockIcon className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          <p className="text-gray-600">
            No active intents to monitor. Create an intent to get started.
          </p>
        </div>
      )}

      {isConnected && activeIntentCount > 0 && !isMonitoring && (
        <div className="text-center py-4">
          <p className="text-sm text-gray-600 mb-2">
            {activeIntentCount} intent{activeIntentCount !== 1 ? 's' : ''} ready to monitor
          </p>
          <p className="text-xs text-gray-500">
            Click "Start Monitor" to begin checking campaigns every 30 seconds
          </p>
        </div>
      )}
    </div>
  );
}
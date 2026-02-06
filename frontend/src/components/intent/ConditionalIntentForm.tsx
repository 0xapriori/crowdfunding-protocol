'use client';

import { useState } from 'react';
import { useAccount } from 'wagmi';
import { 
  PlusIcon, 
  TrashIcon, 
  CheckCircleIcon, 
  XCircleIcon,
  CogIcon,
  LightBulbIcon 
} from '@heroicons/react/24/outline';
import { formatCurrency, parseEtherSafe } from '@/lib/utils';
import { useAppStore } from '@/store';
import { IntentExecutor } from './IntentExecutor';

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

const CONDITION_TEMPLATES = {
  threshold: {
    name: 'Funding Threshold',
    description: 'Trigger when campaign reaches funding percentage',
    operators: [
      { value: 'gte', label: 'Greater than or equal to' },
      { value: 'lte', label: 'Less than or equal to' }
    ],
    valueType: 'percentage'
  },
  identity: {
    name: 'Contributor Identity',
    description: 'Trigger based on who contributes',
    operators: [
      { value: 'contains', label: 'Contains address' },
      { value: 'not_contains', label: 'Does not contain address' }
    ],
    valueType: 'address'
  },
  category: {
    name: 'Campaign Category',
    description: 'Trigger for specific campaign categories',
    operators: [
      { value: 'eq', label: 'Is category' },
      { value: 'contains', label: 'Contains keyword' }
    ],
    valueType: 'select'
  },
  bonusRate: {
    name: 'Bonus Rate',
    description: 'Trigger based on bonus percentage',
    operators: [
      { value: 'gte', label: 'At least' },
      { value: 'lte', label: 'At most' }
    ],
    valueType: 'percentage'
  },
  timeRemaining: {
    name: 'Time Remaining',
    description: 'Trigger based on time left in campaign',
    operators: [
      { value: 'lte', label: 'Less than' },
      { value: 'gte', label: 'More than' }
    ],
    valueType: 'time'
  },
  creator: {
    name: 'Campaign Creator',
    description: 'Trigger for specific creators',
    operators: [
      { value: 'eq', label: 'Is creator' },
      { value: 'not_contains', label: 'Is not creator' }
    ],
    valueType: 'address'
  }
};

const CATEGORIES = ['DeFi', 'Gaming', 'NFT', 'Infrastructure', 'AI/ML', 'Social', 'Education', 'Other'];

export function ConditionalIntentForm() {
  const { address, isConnected } = useAccount();
  const { addNotification } = useAppStore();
  
  const [intents, setIntents] = useState<ConditionalIntent[]>([]);
  const [isCreating, setIsCreating] = useState(false);
  const [newIntent, setNewIntent] = useState<Partial<ConditionalIntent>>({
    name: '',
    conditions: [],
    action: { type: 'contribute', amount: '1.0' },
    isActive: true
  });

  const addCondition = () => {
    if (!newIntent.conditions) newIntent.conditions = [];
    
    const condition: IntentCondition = {
      id: crypto.randomUUID(),
      type: 'threshold',
      operator: 'gte',
      value: '80',
      description: 'Campaign reaches 80% funding'
    };
    
    setNewIntent({
      ...newIntent,
      conditions: [...newIntent.conditions, condition]
    });
  };

  const updateCondition = (conditionId: string, updates: Partial<IntentCondition>) => {
    if (!newIntent.conditions) return;
    
    setNewIntent({
      ...newIntent,
      conditions: newIntent.conditions.map(c => 
        c.id === conditionId ? { ...c, ...updates } : c
      )
    });
  };

  const removeCondition = (conditionId: string) => {
    if (!newIntent.conditions) return;
    
    setNewIntent({
      ...newIntent,
      conditions: newIntent.conditions.filter(c => c.id !== conditionId)
    });
  };

  const generateConditionDescription = (condition: IntentCondition): string => {
    const template = CONDITION_TEMPLATES[condition.type];
    const operator = template.operators.find(op => op.value === condition.operator);
    
    switch (condition.type) {
      case 'threshold':
        return `Campaign funding ${operator?.label.toLowerCase()} ${condition.value}%`;
      case 'bonusRate':
        return `Bonus rate ${operator?.label.toLowerCase()} ${condition.value}%`;
      case 'timeRemaining':
        return `Time remaining ${operator?.label.toLowerCase()} ${condition.value} hours`;
      case 'category':
        return `Campaign category ${operator?.label.toLowerCase()} "${condition.value}"`;
      case 'identity':
        return `Contributors ${operator?.label.toLowerCase()} ${condition.value}`;
      case 'creator':
        return `Creator ${operator?.label.toLowerCase()} ${condition.value}`;
      default:
        return condition.description;
    }
  };

  const saveIntent = async () => {
    if (!newIntent.name || !newIntent.conditions?.length) {
      addNotification({
        type: 'error',
        title: 'Invalid Intent',
        message: 'Please provide a name and at least one condition.',
      });
      return;
    }

    const intent: ConditionalIntent = {
      id: crypto.randomUUID(),
      name: newIntent.name,
      conditions: newIntent.conditions.map(c => ({
        ...c,
        description: generateConditionDescription(c)
      })),
      action: newIntent.action!,
      isActive: newIntent.isActive!
    };

    setIntents([...intents, intent]);
    setNewIntent({
      name: '',
      conditions: [],
      action: { type: 'contribute', amount: '1.0' },
      isActive: true
    });
    setIsCreating(false);

    addNotification({
      type: 'success',
      title: 'Intent Created',
      message: `Conditional intent "${intent.name}" has been saved.`,
    });
  };

  const toggleIntent = (intentId: string) => {
    setIntents(intents.map(intent => 
      intent.id === intentId 
        ? { ...intent, isActive: !intent.isActive }
        : intent
    ));
  };

  const deleteIntent = (intentId: string) => {
    setIntents(intents.filter(intent => intent.id !== intentId));
    addNotification({
      type: 'info',
      title: 'Intent Deleted',
      message: 'Conditional intent has been removed.',
    });
  };

  const handleIntentExecuted = (intentId: string, campaignId: bigint, success: boolean) => {
    console.log(`Intent ${intentId} executed for campaign ${campaignId}: ${success ? 'success' : 'failed'}`);
  };

  if (!isConnected) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center">
          <CogIcon className="mx-auto h-12 w-12 text-gray-400" />
          <h1 className="mt-4 text-3xl font-bold text-gray-900">Conditional Intents</h1>
          <p className="mt-2 text-lg text-gray-600 mb-8">
            Connect your wallet to set up automated contribution rules.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center mb-4">
          <CogIcon className="h-8 w-8 text-blue-600 mr-3" />
          <h1 className="text-3xl font-bold text-gray-900">Conditional Intents</h1>
        </div>
        <p className="text-lg text-gray-600">
          Set up automated rules to contribute to campaigns when specific conditions are met.
        </p>
        
        {/* Info Box */}
        <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-start">
            <LightBulbIcon className="h-6 w-6 text-blue-600 mr-3 mt-0.5" />
            <div>
              <h3 className="text-sm font-semibold text-blue-900 mb-1">
                How Conditional Intents Work
              </h3>
              <p className="text-sm text-blue-800">
                Create rules that automatically execute actions when campaigns meet your criteria. 
                For example: "Contribute 2 ETH when a DeFi campaign reaches 75% funding with 15%+ bonus rate."
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Active Intents */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg shadow">
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">
                Your Intents ({intents.length})
              </h2>
              <button
                onClick={() => setIsCreating(true)}
                className="inline-flex items-center px-3 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
              >
                <PlusIcon className="h-4 w-4 mr-2" />
                Create Intent
              </button>
            </div>
            
            <div className="divide-y divide-gray-200">
              {intents.length === 0 ? (
                <div className="p-8 text-center">
                  <CogIcon className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No Intents Yet</h3>
                  <p className="text-gray-600 mb-4">
                    Create your first conditional intent to automate your contributions.
                  </p>
                  <button
                    onClick={() => setIsCreating(true)}
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
                  >
                    <PlusIcon className="h-4 w-4 mr-2" />
                    Get Started
                  </button>
                </div>
              ) : (
                intents.map((intent) => (
                  <div key={intent.id} className="p-6">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center">
                        <div className={`
                          w-3 h-3 rounded-full mr-3
                          ${intent.isActive ? 'bg-green-500' : 'bg-gray-300'}
                        `} />
                        <h3 className="text-lg font-medium text-gray-900">
                          {intent.name}
                        </h3>
                      </div>
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => toggleIntent(intent.id)}
                          className={`
                            inline-flex items-center px-2 py-1 rounded-full text-xs font-medium
                            ${intent.isActive 
                              ? 'bg-green-100 text-green-800 hover:bg-green-200' 
                              : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                            }
                          `}
                        >
                          {intent.isActive ? (
                            <>
                              <CheckCircleIcon className="h-3 w-3 mr-1" />
                              Active
                            </>
                          ) : (
                            <>
                              <XCircleIcon className="h-3 w-3 mr-1" />
                              Paused
                            </>
                          )}
                        </button>
                        <button
                          onClick={() => deleteIntent(intent.id)}
                          className="text-gray-400 hover:text-red-600"
                        >
                          <TrashIcon className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    <div className="mb-3">
                      <div className="text-sm text-gray-600 mb-2">
                        <strong>Action:</strong> {intent.action.type} {intent.action.amount} ETH
                      </div>
                      <div className="text-sm text-gray-600">
                        <strong>Conditions:</strong>
                      </div>
                      <ul className="mt-1 space-y-1">
                        {intent.conditions.map((condition) => (
                          <li key={condition.id} className="text-sm text-gray-700 ml-4">
                            • {condition.description}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="text-xs text-gray-500">
                      {intent.isActive 
                        ? 'Monitoring campaigns for matching conditions...'
                        : 'Intent is paused and will not execute.'
                      }
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Create Intent Form */}
        {isCreating && (
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow p-6 sticky top-8">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Create New Intent
              </h3>
              
              <div className="space-y-4">
                {/* Intent Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Intent Name
                  </label>
                  <input
                    type="text"
                    value={newIntent.name || ''}
                    onChange={(e) => setNewIntent({ ...newIntent, name: e.target.value })}
                    placeholder="e.g., DeFi High Bonus Auto-Invest"
                    className="w-full rounded-lg border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                  />
                </div>

                {/* Action */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Action
                  </label>
                  <div className="space-y-2">
                    <select
                      value={newIntent.action?.type || 'contribute'}
                      onChange={(e) => setNewIntent({
                        ...newIntent,
                        action: { ...newIntent.action!, type: e.target.value as 'contribute' | 'withdraw' }
                      })}
                      className="w-full rounded-lg border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                    >
                      <option value="contribute">Contribute</option>
                      <option value="withdraw">Withdraw</option>
                    </select>
                    <div className="relative">
                      <input
                        type="text"
                        value={newIntent.action?.amount || '1.0'}
                        onChange={(e) => setNewIntent({
                          ...newIntent,
                          action: { ...newIntent.action!, amount: e.target.value }
                        })}
                        placeholder="0.0"
                        className="w-full rounded-lg border-gray-300 pr-12 focus:border-blue-500 focus:ring-blue-500"
                      />
                      <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                        <span className="text-gray-500 text-sm">ETH</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Conditions */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-sm font-medium text-gray-700">
                      Conditions
                    </label>
                    <button
                      onClick={addCondition}
                      className="inline-flex items-center text-sm text-blue-600 hover:text-blue-800"
                    >
                      <PlusIcon className="h-4 w-4 mr-1" />
                      Add
                    </button>
                  </div>
                  
                  <div className="space-y-3">
                    {newIntent.conditions?.map((condition) => (
                      <div key={condition.id} className="border border-gray-200 rounded-lg p-3">
                        <div className="flex items-center justify-between mb-2">
                          <select
                            value={condition.type}
                            onChange={(e) => updateCondition(condition.id, { 
                              type: e.target.value as any,
                              description: generateConditionDescription({
                                ...condition,
                                type: e.target.value as any
                              })
                            })}
                            className="text-sm rounded border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                          >
                            {Object.entries(CONDITION_TEMPLATES).map(([key, template]) => (
                              <option key={key} value={key}>
                                {template.name}
                              </option>
                            ))}
                          </select>
                          <button
                            onClick={() => removeCondition(condition.id)}
                            className="text-gray-400 hover:text-red-600"
                          >
                            <TrashIcon className="h-4 w-4" />
                          </button>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-2">
                          <select
                            value={condition.operator}
                            onChange={(e) => updateCondition(condition.id, { 
                              operator: e.target.value as any,
                              description: generateConditionDescription({
                                ...condition,
                                operator: e.target.value as any
                              })
                            })}
                            className="text-sm rounded border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                          >
                            {CONDITION_TEMPLATES[condition.type].operators.map(op => (
                              <option key={op.value} value={op.value}>
                                {op.label}
                              </option>
                            ))}
                          </select>
                          
                          {CONDITION_TEMPLATES[condition.type].valueType === 'select' ? (
                            <select
                              value={condition.value}
                              onChange={(e) => updateCondition(condition.id, { 
                                value: e.target.value,
                                description: generateConditionDescription({
                                  ...condition,
                                  value: e.target.value
                                })
                              })}
                              className="text-sm rounded border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                            >
                              {CATEGORIES.map(cat => (
                                <option key={cat} value={cat}>{cat}</option>
                              ))}
                            </select>
                          ) : (
                            <input
                              type="text"
                              value={condition.value}
                              onChange={(e) => updateCondition(condition.id, { 
                                value: e.target.value,
                                description: generateConditionDescription({
                                  ...condition,
                                  value: e.target.value
                                })
                              })}
                              placeholder={
                                CONDITION_TEMPLATES[condition.type].valueType === 'percentage' ? '80' :
                                CONDITION_TEMPLATES[condition.type].valueType === 'time' ? '24' :
                                CONDITION_TEMPLATES[condition.type].valueType === 'address' ? '0x...' :
                                'value'
                              }
                              className="text-sm rounded border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                            />
                          )}
                        </div>
                        
                        <div className="mt-2 text-xs text-gray-600">
                          {generateConditionDescription(condition)}
                        </div>
                      </div>
                    ))}
                    
                    {(!newIntent.conditions || newIntent.conditions.length === 0) && (
                      <div className="text-sm text-gray-500 text-center py-4">
                        No conditions added yet. Click "Add" to create your first condition.
                      </div>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex space-x-3 pt-4">
                  <button
                    onClick={saveIntent}
                    disabled={!newIntent.name || !newIntent.conditions?.length}
                    className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
                  >
                    Save Intent
                  </button>
                  <button
                    onClick={() => {
                      setIsCreating(false);
                      setNewIntent({
                        name: '',
                        conditions: [],
                        action: { type: 'contribute', amount: '1.0' },
                        isActive: true
                      });
                    }}
                    className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Sidebar - only show when not creating */}
        {!isCreating && (
          <div className="space-y-6">
            {/* Intent Monitor */}
            <IntentExecutor 
              intents={intents}
              onIntentExecuted={handleIntentExecuted}
            />
            {/* Intent Statistics */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Intent Statistics
              </h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Active Intents:</span>
                  <span className="font-medium text-green-600">
                    {intents.filter(i => i.isActive).length}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Paused Intents:</span>
                  <span className="font-medium text-gray-600">
                    {intents.filter(i => !i.isActive).length}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Total Intents:</span>
                  <span className="font-medium text-gray-900">
                    {intents.length}
                  </span>
                </div>
              </div>
            </div>

            {/* Intent Templates */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Popular Templates
              </h3>
              <div className="space-y-3">
                <button className="w-full text-left p-3 border border-gray-200 rounded-lg hover:bg-gray-50">
                  <div className="font-medium text-gray-900 text-sm">High Bonus Hunter</div>
                  <div className="text-xs text-gray-600">Contribute when bonus rate ≥ 20%</div>
                </button>
                <button className="w-full text-left p-3 border border-gray-200 rounded-lg hover:bg-gray-50">
                  <div className="font-medium text-gray-900 text-sm">Last Minute Contributor</div>
                  <div className="text-xs text-gray-600">Contribute when &lt; 24h remaining</div>
                </button>
                <button className="w-full text-left p-3 border border-gray-200 rounded-lg hover:bg-gray-50">
                  <div className="font-medium text-gray-900 text-sm">Momentum Investor</div>
                  <div className="text-xs text-gray-600">Contribute when funding ≥ 50%</div>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
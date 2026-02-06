'use client';

import { Fragment } from 'react';
import { Disclosure } from '@headlessui/react';
import { ChevronDownIcon } from '@heroicons/react/24/outline';
import { useCampaignStore } from '@/store';
import { CAMPAIGN_CATEGORIES } from '@/lib/utils';

export function CampaignFilters() {
  const { filters, updateFilters, searchQuery, setSearchQuery } = useCampaignStore();

  const bonusRateOptions = [
    { label: 'All', min: 0, max: 100 },
    { label: '5-10%', min: 5, max: 10 },
    { label: '10-15%', min: 10, max: 15 },
    { label: '15-20%', min: 15, max: 20 },
    { label: '20%+', min: 20, max: 100 },
  ];

  const statusOptions = [
    { label: 'All Campaigns', value: 'all' },
    { label: 'Active Only', value: 'active' },
    { label: 'Successfully Funded', value: 'funded' },
    { label: 'Failed Campaigns', value: 'failed' },
  ];

  const sortOptions = [
    { label: 'Most Recent', value: 'recent' },
    { label: 'Most Popular', value: 'popular' },
    { label: 'Ending Soon', value: 'ending' },
    { label: 'Highest Bonus', value: 'bonus-rate' },
  ];

  return (
    <div className="bg-white rounded-lg shadow p-6 space-y-6">
      {/* Search */}
      <div>
        <label htmlFor="search" className="block text-sm font-medium text-gray-900 mb-2">
          Search Campaigns
        </label>
        <input
          type="text"
          name="search"
          id="search"
          placeholder="Search by title, creator, or category..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
        />
      </div>

      {/* Category Filter */}
      <Disclosure as="div" defaultOpen>
        {({ open }) => (
          <>
            <Disclosure.Button className="flex w-full justify-between rounded-lg bg-gray-50 px-4 py-2 text-left text-sm font-medium text-gray-900 hover:bg-gray-100 focus:outline-none focus-visible:ring focus-visible:ring-blue-500 focus-visible:ring-opacity-75">
              <span>Category</span>
              <ChevronDownIcon
                className={`${open ? 'rotate-180' : ''} h-5 w-5 text-gray-500 transform transition-transform duration-200`}
              />
            </Disclosure.Button>
            <Disclosure.Panel className="pt-4 pb-2">
              <div className="space-y-2">
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="category"
                    value="all"
                    checked={filters.category === 'all'}
                    onChange={(e) => updateFilters({ category: e.target.value })}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                  />
                  <span className="ml-3 text-sm text-gray-700">All Categories</span>
                </label>
                {CAMPAIGN_CATEGORIES.map((category) => (
                  <label key={category} className="flex items-center">
                    <input
                      type="radio"
                      name="category"
                      value={category}
                      checked={filters.category === category}
                      onChange={(e) => updateFilters({ category: e.target.value })}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                    />
                    <span className="ml-3 text-sm text-gray-700">{category}</span>
                  </label>
                ))}
              </div>
            </Disclosure.Panel>
          </>
        )}
      </Disclosure>

      {/* Bonus Rate Filter */}
      <Disclosure as="div" defaultOpen>
        {({ open }) => (
          <>
            <Disclosure.Button className="flex w-full justify-between rounded-lg bg-gray-50 px-4 py-2 text-left text-sm font-medium text-gray-900 hover:bg-gray-100 focus:outline-none focus-visible:ring focus-visible:ring-blue-500 focus-visible:ring-opacity-75">
              <span>Bonus Rate</span>
              <ChevronDownIcon
                className={`${open ? 'rotate-180' : ''} h-5 w-5 text-gray-500 transform transition-transform duration-200`}
              />
            </Disclosure.Button>
            <Disclosure.Panel className="pt-4 pb-2">
              <div className="space-y-2">
                {bonusRateOptions.map((option) => (
                  <label key={option.label} className="flex items-center">
                    <input
                      type="radio"
                      name="bonusRate"
                      value={`${option.min}-${option.max}`}
                      checked={
                        filters.bonusRate.min === option.min && 
                        filters.bonusRate.max === option.max
                      }
                      onChange={() => 
                        updateFilters({ 
                          bonusRate: { min: option.min, max: option.max } 
                        })
                      }
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                    />
                    <span className="ml-3 text-sm text-gray-700">{option.label}</span>
                  </label>
                ))}
              </div>
            </Disclosure.Panel>
          </>
        )}
      </Disclosure>

      {/* Status Filter */}
      <Disclosure as="div" defaultOpen>
        {({ open }) => (
          <>
            <Disclosure.Button className="flex w-full justify-between rounded-lg bg-gray-50 px-4 py-2 text-left text-sm font-medium text-gray-900 hover:bg-gray-100 focus:outline-none focus-visible:ring focus-visible:ring-blue-500 focus-visible:ring-opacity-75">
              <span>Status</span>
              <ChevronDownIcon
                className={`${open ? 'rotate-180' : ''} h-5 w-5 text-gray-500 transform transition-transform duration-200`}
              />
            </Disclosure.Button>
            <Disclosure.Panel className="pt-4 pb-2">
              <div className="space-y-2">
                {statusOptions.map((option) => (
                  <label key={option.value} className="flex items-center">
                    <input
                      type="radio"
                      name="status"
                      value={option.value}
                      checked={filters.fundingStatus === option.value}
                      onChange={(e) => updateFilters({ fundingStatus: e.target.value as any })}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                    />
                    <span className="ml-3 text-sm text-gray-700">{option.label}</span>
                  </label>
                ))}
              </div>
            </Disclosure.Panel>
          </>
        )}
      </Disclosure>

      {/* Sort Options */}
      <div>
        <label htmlFor="sort" className="block text-sm font-medium text-gray-900 mb-2">
          Sort By
        </label>
        <select
          id="sort"
          name="sort"
          value={filters.sortBy}
          onChange={(e) => updateFilters({ sortBy: e.target.value as any })}
          className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
        >
          {sortOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
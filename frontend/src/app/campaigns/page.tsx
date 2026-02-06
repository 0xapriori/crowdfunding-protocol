import { AppLayout } from '@/components/layout/AppLayout';
import { CampaignGrid } from '@/components/campaigns/CampaignGrid';
import { CampaignFilters } from '@/components/campaigns/CampaignFilters';

export default function CampaignsPage() {
  return (
    <AppLayout>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Discover Campaigns
          </h1>
          <p className="mt-2 text-lg text-gray-600">
            Browse active campaigns and find projects that interest you. Remember, you always profit!
          </p>
        </div>

        <div className="lg:grid lg:grid-cols-4 lg:gap-8">
          {/* Filters Sidebar */}
          <div className="lg:col-span-1">
            <CampaignFilters />
          </div>

          {/* Campaign Grid */}
          <div className="lg:col-span-3">
            <CampaignGrid />
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
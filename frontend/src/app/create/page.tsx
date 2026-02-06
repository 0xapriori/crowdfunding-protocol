import { AppLayout } from '@/components/layout/AppLayout';
import { CreateCampaignForm } from '@/components/campaigns/CreateCampaignForm';

export default function CreateCampaignPage() {
  return (
    <AppLayout>
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Create New Campaign</h1>
          <p className="mt-2 text-lg text-gray-600">
            Launch your project with risk-free crowdfunding. Set up bonus incentives to guarantee backer satisfaction.
          </p>
        </div>

        <CreateCampaignForm />
      </div>
    </AppLayout>
  );
}
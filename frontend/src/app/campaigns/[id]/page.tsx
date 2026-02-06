import { AppLayout } from '@/components/layout/AppLayout';
import { CampaignDetails } from '@/components/campaigns/CampaignDetails';

interface CampaignPageProps {
  params: {
    id: string;
  };
}

export default function CampaignPage({ params }: CampaignPageProps) {
  return (
    <AppLayout>
      <CampaignDetails campaignId={params.id} />
    </AppLayout>
  );
}
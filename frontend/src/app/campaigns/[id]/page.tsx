import { AppLayout } from '@/components/layout/AppLayout';
import { CampaignDetails } from '@/components/campaigns/CampaignDetails';

interface CampaignPageProps {
  params: {
    id: string;
  };
}

// Generate static params for static export
export function generateStaticParams() {
  // For static export, we'll generate a few sample campaign IDs
  // In a real app, this would fetch from your data source
  return [
    { id: '1' },
    { id: '2' },
    { id: '3' },
    { id: '4' },
    { id: '5' },
  ];
}

export default function CampaignPage({ params }: CampaignPageProps) {
  return (
    <AppLayout>
      <CampaignDetails campaignId={params.id} />
    </AppLayout>
  );
}
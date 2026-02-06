import { AppLayout } from '@/components/layout/AppLayout';
import { UserDashboard } from '@/components/dashboard/UserDashboard';

export default function DashboardPage() {
  return (
    <AppLayout>
      <UserDashboard />
    </AppLayout>
  );
}
import { AppLayout } from '@/components/layout/AppLayout';
import { ConditionalIntentForm } from '@/components/intent/ConditionalIntentForm';

export default function IntentsPage() {
  return (
    <AppLayout>
      <ConditionalIntentForm />
    </AppLayout>
  );
}
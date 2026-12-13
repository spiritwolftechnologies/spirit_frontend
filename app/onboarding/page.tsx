import type { Metadata } from 'next';
import RequireAuth from '@/components/RequireAuth';
import OnboardingForm from './OnboardingForm';

export const metadata: Metadata = { title: 'Business profile' };
export default function Page() {
  return (
    <RequireAuth>
      <OnboardingForm />
    </RequireAuth>
  );
}

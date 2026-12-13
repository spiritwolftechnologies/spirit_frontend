import type { Metadata } from 'next';
import RequireAuth from '@/components/RequireAuth';
import AnalysisView from './AnalysisView';

export const metadata: Metadata = { title: 'Analysis' };
export default function Page() {
  return (
    <RequireAuth>
      <AnalysisView />
    </RequireAuth>
  );
}

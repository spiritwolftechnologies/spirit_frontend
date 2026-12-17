import type { Metadata } from 'next';
import RequireAuth from '@/components/RequireAuth';
import WorkspaceConsole from './WorkspaceConsole';

export const metadata: Metadata = { title: 'Business command centre' };
export default function Page() {
  return <RequireAuth><WorkspaceConsole /></RequireAuth>;
}

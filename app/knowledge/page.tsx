import type { Metadata } from 'next';
import RequireAuth from '@/components/RequireAuth';
import KnowledgeBase from './KnowledgeBase';

export const metadata: Metadata = { title: 'Knowledge base' };
export default function Page() { return <RequireAuth><KnowledgeBase /></RequireAuth>; }

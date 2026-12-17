import type { Metadata } from 'next';
import RequireAuth from '@/components/RequireAuth';
import ScenarioPlanner from './ScenarioPlanner';

export const metadata: Metadata = { title: 'Financial scenarios' };
export default function Page() { return <RequireAuth><ScenarioPlanner /></RequireAuth>; }

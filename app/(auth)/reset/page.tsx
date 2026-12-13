import type { Metadata } from 'next';
import ResetForm from './ResetForm';

export const metadata: Metadata = { title: 'Set new password' };
export default function Page() {
  return <ResetForm />;
}

import { redirect } from 'next/navigation';
import { getProfile } from '@/lib/auth';
import { NewCustomerForm } from './new-customer-form';

export default async function NuevoClientePage() {
  const profile = await getProfile();
  if (!profile) redirect('/login');

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
        Nuevo cliente
      </h1>
      <NewCustomerForm organizationId={profile.organization_id} />
    </div>
  );
}
import { redirect } from 'next/navigation';
import { getProfile } from '@/lib/auth';
import { canAccessExpenses } from '@/lib/auth';
import { NewExpenseForm } from './new-expense-form';

export default async function NuevoGastoPage() {
  const profile = await getProfile();
  if (!profile) redirect('/login');
  if (!canAccessExpenses(profile.role)) redirect('/dashboard');

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
        Registrar gasto
      </h1>
      <NewExpenseForm organizationId={profile.organization_id} />
    </div>
  );
}
import { redirect } from 'next/navigation';
import { getProfile } from '@/lib/auth';
import { SaleForm } from './sale-form';

export default async function NuevaVentaPage() {
  const profile = await getProfile();
  if (!profile) redirect('/login');

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
        Registrar venta
      </h1>
      <SaleForm
        organizationId={profile.organization_id}
        userId={profile.id}
      />
    </div>
  );
}

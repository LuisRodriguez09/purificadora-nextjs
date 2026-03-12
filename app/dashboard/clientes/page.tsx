import { redirect } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { getProfile } from '@/lib/auth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export default async function ClientesPage() {
  const profile = await getProfile();
  if (!profile) redirect('/login');

  const supabase = await createClient();
  const { data: customers } = await supabase
    .from('customers')
    .select('*')
    .eq('organization_id', profile.organization_id)
    .order('name');

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
          Clientes
        </h1>
        <Link href="/dashboard/clientes/nuevo">
          <Button size="lg" className="w-full sm:w-auto min-h-[3rem]">
            Nuevo cliente
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Listado</CardTitle>
        </CardHeader>
        <CardContent>
          {!customers?.length ? (
            <p className="text-zinc-500 py-4">No hay clientes.</p>
          ) : (
            <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {customers.map((c: { id: string; name: string; phone: string | null; address: string | null }) => (
                <li key={c.id} className="py-3 flex justify-between items-start">
                  <div>
                    <p className="font-medium">{c.name}</p>
                    {c.phone && <p className="text-sm text-zinc-500">{c.phone}</p>}
                    {c.address && <p className="text-sm text-zinc-500">{c.address}</p>}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
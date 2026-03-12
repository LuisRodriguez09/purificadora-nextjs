import { redirect } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { getProfile } from '@/lib/auth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export default async function VentasPage() {
  const profile = await getProfile();
  if (!profile) redirect('/login');

  const supabase = await createClient();
  const { data: sales } = await supabase
    .from('sales')
    .select(`
      id,
      total,
      status,
      created_at,
      customers(name)
    `)
    .eq('organization_id', profile.organization_id)
    .order('created_at', { ascending: false })
    .limit(50);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
          Ventas
        </h1>
        <Link href="/dashboard/ventas/nueva">
          <Button size="lg" className="w-full sm:w-auto min-h-[3rem]">
            Nueva venta
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Historial</CardTitle>
        </CardHeader>
        <CardContent>
          {!sales?.length ? (
            <p className="text-zinc-500 py-4">No hay ventas registradas.</p>
          ) : (
            <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {(sales as { id: string; total: number; status: string; created_at: string; customers: { name: string } | null }[]).map((s) => (
                <li key={s.id} className="py-3 flex justify-between items-center">
                  <div>
                    <p className="font-medium">
                      {s.customers?.name ?? 'Cliente general'}
                    </p>
                    <p className="text-sm text-zinc-500">
                      {new Date(s.created_at).toLocaleString('es-MX')}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">
                      ${Number(s.total).toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                    </p>
                    <span
                      className={`text-xs font-medium ${s.status === 'pagado' ? 'text-emerald-600' : 'text-amber-600'}`}
                    >
                      {s.status}
                    </span>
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
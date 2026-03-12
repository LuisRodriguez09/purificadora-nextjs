export const revalidate = 60;

import { redirect } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { getProfile } from '@/lib/auth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { canAccessExpenses } from '@/lib/auth';

export default async function DashboardPage() {
  const profile = await getProfile();


  const supabase = await createClient();
  const orgId = profile && profile.organization_id;
  const today = new Date().toISOString().split('T')[0];

  const [
    { data: salesToday },
    { data: expensesToday },
    { data: criticalStock },
    { data: newCustomers },
  ] = await Promise.all([
    supabase
      .from('sales')
      .select('id, total')
      .eq('organization_id', orgId)
      .gte('created_at', `${today}T00:00:00`)
      .lt('created_at', `${today}T23:59:59.999`),
    canAccessExpenses(profile?.role ?? 'employee')
      ? supabase
          .from('expenses')
          .select('id, amount')
          .eq('organization_id', orgId)
          .eq('date', today)
      : { data: [] },
    supabase
      .from('products')
      .select('id, name, stock')
      .eq('organization_id', orgId)
      .lt('stock', 10),
    supabase
      .from('customers')
      .select('id')
      .eq('organization_id', orgId)
      .gte('created_at', `${today}T00:00:00`)
      .lt('created_at', `${today}T23:59:59.999`),
  ]);

  const kpiVentas = (salesToday ?? []).reduce((sum, s) => sum + Number(s.total), 0);
  const kpiGastos = canAccessExpenses(profile?.role ?? 'employee')
    ? (expensesToday ?? []).reduce((sum, e) => sum + Number(e.amount), 0)
    : null;
  const kpiStockCritico = (criticalStock ?? []).length;
  const kpiClientesNuevos = (newCustomers ?? []).length;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
        Dashboard
      </h1>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
              Ventas del día
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-emerald-600">
              ${kpiVentas.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
            </p>
          </CardContent>
        </Card>

        {kpiGastos !== null && (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
                Gastos del día
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-amber-600">
                ${kpiGastos.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
              </p>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
              Stock crítico
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-red-600">{kpiStockCritico}</p>
            <p className="text-xs text-zinc-500">productos &lt; 10 unidades</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
              Clientes nuevos
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-blue-600">{kpiClientesNuevos}</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Acciones rápidas</CardTitle>
        </CardHeader>
        <CardContent>
          <Link href="/dashboard/ventas/nueva">
            <Button size="xl" className="w-full min-h-[4rem] text-lg md:max-w-xs">
              Registrar venta
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
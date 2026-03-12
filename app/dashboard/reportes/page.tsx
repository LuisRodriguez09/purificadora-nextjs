import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { getProfile } from '@/lib/auth';
import { canAccessReports } from '@/lib/auth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default async function ReportesPage() {
  const profile = await getProfile();
  if (!profile) redirect('/login');
  if (!canAccessReports(profile.role)) redirect('/dashboard');

  const supabase = await createClient();
  const orgId = profile.organization_id;
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];

  const [
    { data: salesMonth },
    { data: expensesMonth },
  ] = await Promise.all([
    supabase
      .from('sales')
      .select('total')
      .eq('organization_id', orgId)
      .gte('created_at', `${startOfMonth}T00:00:00`),
    supabase
      .from('expenses')
      .select('amount')
      .eq('organization_id', orgId)
      .gte('date', startOfMonth),
  ]);

  const totalVentas = (salesMonth ?? []).reduce((s, x) => s + Number(x.total), 0);
  const totalGastos = (expensesMonth ?? []).reduce((s, x) => s + Number(x.amount), 0);
  const balance = totalVentas - totalGastos;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
        Reportes
      </h1>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
              Ventas del mes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-emerald-600">
              ${totalVentas.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
              Gastos del mes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-amber-600">
              ${totalGastos.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
              Balance del mes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className={`text-2xl font-bold ${balance >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
              ${balance.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
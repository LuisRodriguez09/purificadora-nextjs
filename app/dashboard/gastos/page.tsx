import { redirect } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { getProfile } from '@/lib/auth';
import { canAccessExpenses } from '@/lib/auth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export default async function GastosPage() {
  const profile = await getProfile();
  if (!profile) redirect('/login');
  if (!canAccessExpenses(profile.role)) redirect('/dashboard');

  const supabase = await createClient();
  const { data: expenses } = await supabase
    .from('expenses')
    .select('*')
    .eq('organization_id', profile.organization_id)
    .order('date', { ascending: false })
    .limit(100);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
          Gastos
        </h1>
        <Link href="/dashboard/gastos/nuevo">
          <Button size="lg" className="w-full sm:w-auto min-h-[3rem]">
            Registrar gasto
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Historial</CardTitle>
        </CardHeader>
        <CardContent>
          {!expenses?.length ? (
            <p className="text-zinc-500 py-4">No hay gastos registrados.</p>
          ) : (
            <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {(expenses as { id: string; description: string; amount: number; category: string; date: string }[]).map((e) => (
                <li key={e.id} className="py-3 flex justify-between items-center">
                  <div>
                    <p className="font-medium">{e.description}</p>
                    <p className="text-sm text-zinc-500">{e.category} · {new Date(e.date).toLocaleDateString('es-MX')}</p>
                  </div>
                  <p className="font-semibold text-amber-600">
                    ${Number(e.amount).toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { getProfile } from '@/lib/auth';
import { canAccessExpenses } from '@/lib/auth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export default async function ProductosPage() {
  const profile = await getProfile();
  if (!profile) redirect('/login');
  if (!canAccessExpenses(profile.role)) redirect('/dashboard');

  const supabase = await createClient();
  const { data: products } = await supabase
    .from('products')
    .select('*')
    .eq('organization_id', profile.organization_id)
    .order('name');

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
          Productos
        </h1>
        <Link href="/dashboard/productos/nuevo">
          <Button size="lg" className="w-full sm:w-auto min-h-[3rem]">
            Nuevo producto
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Listado</CardTitle>
        </CardHeader>
        <CardContent>
          {!products?.length ? (
            <p className="text-zinc-500 py-4">No hay productos. Agrega al menos uno para registrar ventas.</p>
          ) : (
            <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {(products as { id: string; name: string; price: number; stock: number }[]).map((p) => (
                <li key={p.id} className="py-3 flex justify-between items-center">
                  <p className="font-medium">{p.name}</p>
                  <div className="text-right">
                    <p>${Number(p.price).toLocaleString('es-MX', { minimumFractionDigits: 2 })}</p>
                    <p className={`text-sm ${p.stock < 10 ? 'text-red-600' : 'text-zinc-500'}`}>
                      Stock: {p.stock}
                    </p>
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
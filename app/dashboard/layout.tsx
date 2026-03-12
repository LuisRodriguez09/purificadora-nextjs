import { redirect } from 'next/navigation';
import Link from 'next/link';
import { getProfile } from '@/lib/auth';
import { Button } from '@/components/ui/button';
import { canAccessExpenses, canAccessReports } from '@/lib/auth';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
	const profile = await getProfile();
	const showExpenses = profile ? canAccessExpenses(profile.role) : false;
	const showReports = profile ? canAccessReports(profile.role) : false;

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <header className="sticky top-0 z-40 border-b border-zinc-200 bg-white/95 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/95">
        <div className="flex h-14 items-center justify-between px-4">
          <Link href="/dashboard" className="font-semibold text-zinc-900 dark:text-zinc-50">
            Purificadora
          </Link>
          <nav className="flex items-center gap-2">
            <Link href="/dashboard">
              <Button variant="ghost" size="sm">Inicio</Button>
            </Link>
            <Link href="/dashboard/ventas">
              <Button variant="ghost" size="sm">Ventas</Button>
            </Link>
            <Link href="/dashboard/clientes">
              <Button variant="ghost" size="sm">Clientes</Button>
            </Link>
            {showExpenses && (
              <>
                <Link href="/dashboard/productos">
                  <Button variant="ghost" size="sm">Productos</Button>
                </Link>
                <Link href="/dashboard/gastos">
                  <Button variant="ghost" size="sm">Gastos</Button>
                </Link>
              </>
            )}
            {showReports && (
              <Link href="/dashboard/reportes">
                <Button variant="ghost" size="sm">Reportes</Button>
              </Link>
            )}
            <form action="/auth/signout" method="POST">
              <Button type="submit" variant="outline" size="sm">Salir</Button>
            </form>
          </nav>
        </div>
      </header>
      <main className="p-4 pb-20 md:p-6">{children}</main>
    </div>
  );
}
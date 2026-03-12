import { redirect } from 'next/navigation';
import { getProfile } from '@/lib/auth';
import { LoginForm } from './login-form';

export default async function LoginPage() {
  const profile = await getProfile();
  if (profile) redirect('/dashboard');

  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-4 bg-zinc-50 dark:bg-zinc-950">
      <div className="w-full max-w-sm space-y-6">
        <h1 className="text-2xl font-bold text-center text-zinc-900 dark:text-zinc-50">
          Purificadora
        </h1>
        <LoginForm />
      </div>
    </div>
  );
}
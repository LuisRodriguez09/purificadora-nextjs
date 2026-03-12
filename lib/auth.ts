import { createClient } from '@/lib/supabase/server';
import type { Profile } from '@/lib/types/database';
import { cache } from 'react';

export async function getSession() {
  const supabase = await createClient();
  const { data: { session } } = await supabase.auth.getSession();
  return session;
}

export const getProfile = cache(async (): Promise<Profile | null> => {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user?.id) return null;

  const { data } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  return data as Profile | null;
});

export function canAccessExpenses(role: string): boolean {
  return role === 'admin';
}

export function canAccessReports(role: string): boolean {
  return role === 'admin';
}

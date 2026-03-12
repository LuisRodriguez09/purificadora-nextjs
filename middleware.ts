import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

interface SupabaseCookieOptions {
  domain?: string;
  expires?: Date;
  httpOnly?: boolean;
  maxAge?: number;
  path?: string;
  sameSite?: boolean | 'lax' | 'strict' | 'none';
  secure?: boolean;
}

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request: { headers: request.headers } });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return request.cookies.getAll(); },
        setAll(cookiesToSet: Array<{ name: string; value: string; options: SupabaseCookieOptions }>) {
          cookiesToSet.forEach(({ name, value, options }) => {
            request.cookies.set(name, value);
            response.cookies.set(name, value, options);
          });
        },
      },
    }
  );

  const { data: { session } } = await supabase.auth.getSession();

  const url = request.nextUrl.clone();
  const isDashboard = url.pathname.startsWith('/dashboard');
  const isLogin = url.pathname === '/login';
  const isRoot = url.pathname === '/';

  // 1. Si intenta entrar a Dashboard o Raíz sin sesión -> Login
  if ((isDashboard || isRoot) && !session) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // 2. Si ya tiene sesión e intenta ir a Login o Raíz -> Dashboard
  if ((isLogin || isRoot) && session) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  return response;
}

export const config = {
  // Quitamos '/' del matcher para manejarlo dentro de la lógica o dejarlo libre
  matcher: ['/', '/dashboard/:path*', '/login'],
};
# Purificadora — SaaS Multi-tenant

SaaS para purificadoras de agua: ventas, clientes, productos, gastos y reportes. Next.js (App Router), Tailwind, Supabase y PWA.

## Requisitos

- Node.js 20+
- Cuenta Supabase

## Configuración

1. **Clonar y dependencias**
   ```bash
   npm install
   ```

2. **Variables de entorno**
   - Copia `.env.example` a `.env.local`
   - En el dashboard de Supabase: Project Settings → API → `URL` y `anon public` key

3. **Base de datos**
   - En Supabase: SQL Editor → ejecutar en orden los archivos en `supabase/migrations/`
   - El archivo `001_initial_schema.sql` crea: `organizations`, `profiles`, `products`, `customers`, `sales`, `sale_items`, `expenses` con RLS por `organization_id`

4. **Primer uso**
   - Crea una organización y un usuario en Supabase Auth.
   - Inserta un registro en `profiles` con ese `id` (auth.users), `email`, `role` ('admin' o 'employee'), `organization_id`.
   - Opcional: ejecutar `supabase/seed.sql` para datos de prueba (ajusta los UUIDs).

## Roles

- **employee**: solo ve Ventas y Clientes; puede registrar ventas y clientes.
- **admin**: ve todo: Dashboard, Ventas, Clientes, Productos, Gastos, Reportes.

## Scripts

- `npm run dev` — desarrollo
- `npm run build` — build (usa `--webpack` por next-pwa)
- `npm run start` — producción

## PWA

- Manifest en `app/manifest.ts`.
- Iconos: coloca `icon-192x192.png` e `icon-512x512.png` en `public/icons/` (ver `public/icons/README.md`).
- Service worker generado por `@ducanh2912/next-pwa` en `public/sw.js` al hacer build.

## Estructura relevante

```
app/
  dashboard/          # Layout con nav según rol
    page.tsx           # Dashboard + 4 KPIs
    ventas/            # Listado + Nueva venta (form móvil-friendly)
    clientes/          # Listado + Nuevo cliente
    productos/         # Solo admin
    gastos/            # Solo admin
    reportes/          # Solo admin
  login/
  auth/callback/       # OAuth callback
  auth/signout/       # Cerrar sesión
lib/
  supabase/           # client (browser) y server
  auth.ts             # getProfile, canAccessExpenses/Reports
  types/database.ts
supabase/
  migrations/
    001_initial_schema.sql
```

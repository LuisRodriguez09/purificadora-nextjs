-- ============================================
-- SaaS Purificadoras - Esquema Multi-tenant
-- Todas las tablas con organization_id
-- ============================================

-- Extensión UUID (habitual en Supabase)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- --------------------------------------------
-- 1. ORGANIZATIONS (tenant)
-- --------------------------------------------
CREATE TABLE public.organizations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- --------------------------------------------
-- 2. PROFILES (vinculado a auth.users de Supabase)
-- --------------------------------------------
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin', 'employee')),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  full_name TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_profiles_organization ON public.profiles(organization_id);
CREATE INDEX idx_profiles_role ON public.profiles(role);

-- --------------------------------------------
-- 3. PRODUCTS
-- --------------------------------------------
CREATE TABLE public.products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  price DECIMAL(12, 2) NOT NULL CHECK (price >= 0),
  stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_products_organization ON public.products(organization_id);
CREATE INDEX idx_products_stock ON public.products(organization_id, stock) WHERE stock < 10;

-- --------------------------------------------
-- 4. CUSTOMERS
-- --------------------------------------------
CREATE TABLE public.customers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  address TEXT,
  phone TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_customers_organization ON public.customers(organization_id);
CREATE INDEX idx_customers_created ON public.customers(organization_id, created_at DESC);

-- --------------------------------------------
-- 5. SALES
-- --------------------------------------------
CREATE TABLE public.sales (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  customer_id UUID REFERENCES public.customers(id) ON DELETE SET NULL,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  total DECIMAL(12, 2) NOT NULL CHECK (total >= 0),
  status TEXT NOT NULL CHECK (status IN ('pagado', 'deuda')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_sales_organization ON public.sales(organization_id);
CREATE INDEX idx_sales_created ON public.sales(organization_id, created_at DESC);
CREATE INDEX idx_sales_customer ON public.sales(customer_id);

-- Líneas de venta (producto, cantidad, precio)
CREATE TABLE public.sale_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  sale_id UUID NOT NULL REFERENCES public.sales(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE RESTRICT,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit_price DECIMAL(12, 2) NOT NULL CHECK (unit_price >= 0),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_sale_items_sale ON public.sale_items(sale_id);

-- --------------------------------------------
-- 6. EXPENSES (multi-tenant)
-- --------------------------------------------
CREATE TABLE public.expenses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  description TEXT NOT NULL,
  amount DECIMAL(12, 2) NOT NULL CHECK (amount >= 0),
  category TEXT NOT NULL,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_expenses_organization ON public.expenses(organization_id);
CREATE INDEX idx_expenses_date ON public.expenses(organization_id, date DESC);

-- --------------------------------------------
-- RLS (Row Level Security) - Aislamiento por organización
-- --------------------------------------------
ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sales ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sale_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;

-- Función: obtener organization_id del usuario actual
CREATE OR REPLACE FUNCTION public.get_my_organization_id()
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT organization_id FROM public.profiles WHERE id = auth.uid()
$$;

-- Policies: cada tabla solo permite ver/editar datos de la organización del usuario
CREATE POLICY "Users see own org" ON public.organizations
  FOR ALL USING (id = public.get_my_organization_id());

CREATE POLICY "Users see own org profiles" ON public.profiles
  FOR ALL USING (organization_id = public.get_my_organization_id());

CREATE POLICY "Users see own org products" ON public.products
  FOR ALL USING (organization_id = public.get_my_organization_id());

CREATE POLICY "Users see own org customers" ON public.customers
  FOR ALL USING (organization_id = public.get_my_organization_id());

CREATE POLICY "Users see own org sales" ON public.sales
  FOR ALL USING (organization_id = public.get_my_organization_id());

CREATE POLICY "Users see own org sale_items" ON public.sale_items
  FOR ALL USING (
    sale_id IN (SELECT id FROM public.sales WHERE organization_id = public.get_my_organization_id())
  );

CREATE POLICY "Users see own org expenses" ON public.expenses
  FOR ALL USING (organization_id = public.get_my_organization_id());

-- Trigger: crear profile al registrar usuario (ajustar según tu flujo de invitación)
-- Por defecto no auto-creamos profile; se puede hacer desde el dashboard o con trigger tras invitación.
-- Comentado: CREATE OR REPLACE FUNCTION public.handle_new_user() ...

-- Trigger updated_at
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

CREATE TRIGGER organizations_updated_at BEFORE UPDATE ON public.organizations
  FOR EACH ROW EXECUTE PROCEDURE public.set_updated_at();
CREATE TRIGGER profiles_updated_at BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE PROCEDURE public.set_updated_at();
CREATE TRIGGER products_updated_at BEFORE UPDATE ON public.products
  FOR EACH ROW EXECUTE PROCEDURE public.set_updated_at();
CREATE TRIGGER customers_updated_at BEFORE UPDATE ON public.customers
  FOR EACH ROW EXECUTE PROCEDURE public.set_updated_at();
CREATE TRIGGER sales_updated_at BEFORE UPDATE ON public.sales
  FOR EACH ROW EXECUTE PROCEDURE public.set_updated_at();
CREATE TRIGGER expenses_updated_at BEFORE UPDATE ON public.expenses
  FOR EACH ROW EXECUTE PROCEDURE public.set_updated_at();

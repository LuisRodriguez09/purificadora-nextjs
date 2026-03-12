export type Role = 'admin' | 'employee';
export type SaleStatus = 'pagado' | 'deuda';

export interface Organization {
  id: string;
  name: string;
  created_at: string;
  updated_at: string;
}

export interface Profile {
  id: string;
  email: string;
  role: Role;
  organization_id: string;
  full_name: string | null;
  created_at: string;
  updated_at: string;
}

export interface Product {
  id: string;
  organization_id: string;
  name: string;
  price: number;
  stock: number;
  created_at: string;
  updated_at: string;
}

export interface Customer {
  id: string;
  organization_id: string;
  name: string;
  address: string | null;
  phone: string | null;
  created_at: string;
  updated_at: string;
}

export interface Sale {
  id: string;
  organization_id: string;
  customer_id: string | null;
  user_id: string;
  total: number;
  status: SaleStatus;
  created_at: string;
  updated_at: string;
}

export interface SaleItem {
  id: string;
  sale_id: string;
  product_id: string;
  quantity: number;
  unit_price: number;
  created_at: string;
}

export interface Expense {
  id: string;
  organization_id: string;
  description: string;
  amount: number;
  category: string;
  date: string;
  created_at: string;
  updated_at: string;
}

export interface SaleWithDetails extends Sale {
  customer?: Customer | null;
  items?: (SaleItem & { product?: Product })[];
}

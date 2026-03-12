'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { createClient } from '@/lib/supabase/client';
import type { Product } from '@/lib/types/database';
import type { Customer } from '@/lib/types/database';

interface SaleFormProps {
  organizationId: string;
  userId: string;
}

interface LineItem {
  product_id: string;
  product_name: string;
  price: number;
  quantity: number;
}

export function SaleForm({ organizationId, userId }: SaleFormProps) {
  const router = useRouter();
  const supabase = createClient();
  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [customerId, setCustomerId] = useState<string>('');
  const [status, setStatus] = useState<'pagado' | 'deuda'>('pagado');
  const [lines, setLines] = useState<LineItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const [pRes, cRes] = await Promise.all([
        supabase.from('products').select('*').eq('organization_id', organizationId).order('name'),
        supabase.from('customers').select('*').eq('organization_id', organizationId).order('name'),
      ]);
      if (pRes.data) setProducts(pRes.data as Product[]);
      if (cRes.data) setCustomers(cRes.data as Customer[]);
    })();
  }, [organizationId]);

  const addLine = () => {
    if (products.length === 0) return;
    const p = products[0];
    setLines((prev) => [
      ...prev,
      { product_id: p.id, product_name: p.name, price: p.price, quantity: 1 },
    ]);
  };

  const updateLine = (index: number, field: 'product_id' | 'quantity', value: string | number) => {
    setLines((prev) => {
      const next = prev.map((l, i) => (i === index ? { ...l } : l));
      if (index >= next.length) return prev;
      if (field === 'product_id') {
        const product = products.find((x) => x.id === value);
        if (product) {
          next[index].product_id = product.id;
          next[index].product_name = product.name;
          next[index].price = product.price;
        }
      } else {
        next[index].quantity = Math.max(1, Number(value));
      }
      return next;
    });
  };

  const removeLine = (index: number) => {
    setLines((prev) => prev.filter((_, i) => i !== index));
  };

  const total = lines.reduce((sum, l) => sum + l.price * l.quantity, 0);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const { data: sale, error: saleError } = await supabase
        .from('sales')
        .insert({
          organization_id: organizationId,
          customer_id: customerId || null,
          user_id: userId,
          total,
          status,
        })
        .select('id')
        .single();

      if (saleError) throw saleError;
      if (!sale?.id) throw new Error('No se creó la venta');

      for (const line of lines) {
        const { error: itemError } = await supabase.from('sale_items').insert({
          sale_id: sale.id,
          product_id: line.product_id,
          quantity: line.quantity,
          unit_price: line.price,
        });
        if (itemError) throw itemError;
      }

      router.push('/dashboard/ventas');
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error al guardar');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Cliente (opcional)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="customer">Cliente</Label>
            <Select
              id="customer"
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value)}
              className="min-h-[3rem] text-base"
            >
              <option value="">Cliente general</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Estado de pago</Label>
            <div className="flex gap-4">
              <label className="flex items-center gap-2 min-h-[3rem]">
                <input
                  type="radio"
                  name="status"
                  checked={status === 'pagado'}
                  onChange={() => setStatus('pagado')}
                  className="w-5 h-5"
                />
                <span className="text-base">Pagado</span>
              </label>
              <label className="flex items-center gap-2 min-h-[3rem]">
                <input
                  type="radio"
                  name="status"
                  checked={status === 'deuda'}
                  onChange={() => setStatus('deuda')}
                  className="w-5 h-5"
                />
                <span className="text-base">Deuda</span>
              </label>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Productos</CardTitle>
          <Button type="button" size="lg" onClick={addLine} className="min-h-[3rem]">
            Agregar producto
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          {lines.length === 0 && (
            <p className="text-zinc-500 py-4">Agrega al menos un producto.</p>
          )}
          {lines.map((line, index) => (
            <div
              key={index}
              className="flex flex-wrap items-end gap-3 rounded-lg border border-zinc-200 p-4 dark:border-zinc-800"
            >
              <div className="flex-1 min-w-[180px] space-y-2">
                <Label>Producto</Label>
                <Select
                  value={line.product_id}
                  onChange={(e) => updateLine(index, 'product_id', e.target.value)}
                  className="min-h-[3rem] text-base"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} - ${p.price}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="w-24 space-y-2">
                <Label>Cantidad</Label>
                <Input
                  type="number"
                  min={1}
                  value={line.quantity}
                  onChange={(e) => updateLine(index, 'quantity', e.target.value)}
                  className="min-h-[3rem] text-base text-center"
                />
              </div>
              <div className="text-lg font-medium shrink-0">
                ${(line.price * line.quantity).toLocaleString('es-MX')}
              </div>
              <Button
                type="button"
                variant="destructive"
                size="icon"
                className="min-h-[3rem] min-w-[3rem]"
                onClick={() => removeLine(index)}
              >
                ×
              </Button>
            </div>
          ))}
          {lines.length > 0 && (
            <p className="text-xl font-bold pt-2">
              Total: ${total.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
            </p>
          )}
        </CardContent>
      </Card>

      {error && (
        <p className="text-red-600 text-sm">{error}</p>
      )}

      <div className="flex gap-4">
        <Button
          type="submit"
          size="xl"
          disabled={loading || lines.length === 0}
          className="flex-1 min-h-[4rem] text-lg"
        >
          {loading ? 'Guardando…' : 'Registrar venta'}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="xl"
          className="min-h-[4rem]"
          onClick={() => router.back()}
        >
          Cancelar
        </Button>
      </div>
    </form>
  );
}

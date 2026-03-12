'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { createClient } from '@/lib/supabase/client';

interface NewProductFormProps {
  organizationId: string;
}

export function NewProductForm({ organizationId }: NewProductFormProps) {
  const router = useRouter();
  const supabase = createClient();
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('0');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const { error: insertError } = await supabase.from('products').insert({
        organization_id: organizationId,
        name,
        price: parseFloat(price),
        stock: parseInt(stock, 10) || 0,
      });
      if (insertError) throw insertError;
      router.push('/dashboard/productos');
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error al guardar');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit}>
      <Card>
        <CardHeader>
          <CardTitle>Datos del producto</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Nombre *</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="min-h-[3rem] text-base"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="price">Precio *</Label>
            <Input
              id="price"
              type="number"
              step="0.01"
              min="0"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              required
              className="min-h-[3rem] text-base"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="stock">Stock inicial</Label>
            <Input
              id="stock"
              type="number"
              min="0"
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              className="min-h-[3rem] text-base"
            />
          </div>
          {error && <p className="text-red-600 text-sm">{error}</p>}
          <div className="flex gap-4">
            <Button type="submit" size="xl" disabled={loading} className="min-h-[4rem]">
              {loading ? 'Guardando…' : 'Guardar producto'}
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
        </CardContent>
      </Card>
    </form>
  );
}
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '../../hooks/useAuth';
import { api } from '../../lib/api';
import { formatMoney } from '../../lib/money';
import { statusLabel } from '../../lib/status';
import type { Order } from '../../lib/types';

export default function OrdersPage() {
  const { user, loading } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) return;
    api<Order[]>('/orders/mine')
      .then(setOrders)
      .catch((err) => setError(err instanceof Error ? err.message : 'Could not load orders'));
  }, [user]);

  if (loading) return <main className="px-4 py-8">Loading...</main>;
  if (!user) {
    return (
      <main className="px-4 py-8">
        <p>Sign in to see your orders.</p>
        <Link href="/login" className="mt-3 inline-block text-red-600">Sign in</Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="text-3xl font-bold">Your orders</h1>
      {error && <p className="mt-4 text-red-600">{error}</p>}
      <div className="mt-6 space-y-4">
        {orders.map((order) => (
          <Link
            key={order.orderNumber}
            href={`/order-tracking?order=${order.orderNumber}`}
            className="block rounded-2xl bg-white p-5 shadow-sm"
          >
            <div className="flex justify-between">
              <div>
                <p className="font-semibold">{order.orderNumber}</p>
                <p className="text-sm text-gray-600">{statusLabel(order.status)}</p>
              </div>
              <p className="font-bold text-red-600">{formatMoney(order.total)}</p>
            </div>
          </Link>
        ))}
        {orders.length === 0 && <p className="text-gray-600">No orders yet.</p>}
      </div>
    </main>
  );
}

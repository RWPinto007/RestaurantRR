'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '../../hooks/useAuth';
import { api, entityId } from '../../lib/api';
import { formatMoney } from '../../lib/money';
import { statusLabel } from '../../lib/status';
import type { MenuItem, Order } from '../../lib/types';

const NEXT_STATUS: Record<string, string> = {
  confirmed: 'preparing',
  preparing: 'ready',
  ready: 'out_for_delivery',
  out_for_delivery: 'delivered',
};

export default function AdminPage() {
  const { user, loading } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [error, setError] = useState('');

  const load = async () => {
    const [orderData, menuData] = await Promise.all([
      api<Order[]>('/orders'),
      api<MenuItem[]>('/menu?all=true'),
    ]);
    setOrders(orderData);
    setMenu(menuData);
  };

  useEffect(() => {
    if (user?.role !== 'admin') return;
    let active = true;
    Promise.all([api<Order[]>('/orders'), api<MenuItem[]>('/menu?all=true')])
      .then(([orderData, menuData]) => {
        if (!active) return;
        setOrders(orderData);
        setMenu(menuData);
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Could not load kitchen');
        }
      });
    return () => {
      active = false;
    };
  }, [user]);

  const advance = async (order: Order) => {
    const next =
      order.orderType === 'pickup' && order.status === 'ready'
        ? 'delivered'
        : NEXT_STATUS[order.status];
    if (!next) return;
    await api(`/orders/${entityId(order)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status: next }),
    });
    await load();
  };

  const toggleAvailability = async (item: MenuItem) => {
    await api(`/menu/${entityId(item)}`, {
      method: 'PUT',
      body: JSON.stringify({ available: !item.available }),
    });
    await load();
  };

  if (loading) return <main className="px-4 py-8">Loading...</main>;
  if (!user || user.role !== 'admin') {
    return (
      <main className="px-4 py-8">
        <p>Kitchen access is for staff.</p>
        <Link href="/login" className="text-red-600">Sign in as admin</Link>
        <p className="mt-2 text-sm text-gray-600">admin@burger.com / admin123</p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-3xl font-bold">Kitchen</h1>
      {error && <p className="mt-3 text-red-600">{error}</p>}
      <section className="mt-6 grid gap-4">
        {orders.map((order) => (
          <article key={order.orderNumber} className="rounded-2xl bg-white p-5 shadow-sm">
            <div className="flex flex-col justify-between gap-3 sm:flex-row">
              <div>
                <h2 className="font-semibold">{order.orderNumber}</h2>
                <p className="text-sm text-gray-600">
                  {order.customerName} · {order.orderType} · {statusLabel(order.status)}
                </p>
                <p className="text-sm text-gray-600">
                  {order.items.map((item) => `${item.name} x${item.quantity}`).join(', ')}
                </p>
              </div>
              <div className="text-right">
                <p className="font-bold">{formatMoney(order.total)}</p>
                <button
                  type="button"
                  onClick={() => advance(order)}
                  className="mt-2 rounded-full bg-red-600 px-4 py-2 text-sm font-semibold text-white"
                >
                  Advance status
                </button>
              </div>
            </div>
          </article>
        ))}
      </section>

      <section className="mt-10">
        <h2 className="text-2xl font-bold">Menu availability</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {menu.map((item) => (
            <div key={entityId(item)} className="flex items-center justify-between rounded-xl bg-white p-4 shadow-sm">
              <div>
                <p className="font-semibold">{item.title}</p>
                <p className="text-sm text-gray-600">{formatMoney(item.price)}</p>
              </div>
              <button
                type="button"
                onClick={() => toggleAvailability(item)}
                className="rounded-full border px-3 py-1 text-sm"
              >
                {item.available ? 'Available' : 'Hidden'}
              </button>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}

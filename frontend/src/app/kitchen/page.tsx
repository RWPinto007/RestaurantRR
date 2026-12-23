'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { STATUS_LABEL, nextStatus, type TrackedOrder } from '../../lib/orders';
import { formatMoney, paymentLabel } from '../../lib/pricing';
import { apiError } from '../../services/api';
import { listOrders, updateOrderStatus } from '../../services/orderService';

export default function Kitchen() {
  const { user, ready } = useAuth();
  const [orders, setOrders] = useState<TrackedOrder[]>([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState('');

  const load = useCallback(async () => {
    try {
      setOrders(await listOrders());
      setError('');
    } catch (err) {
      setError(apiError(err));
    }
  }, []);

  useEffect(() => {
    if (!ready || user?.role !== 'admin') return;
    void load();
    const timer = window.setInterval(() => void load(), 8000);
    return () => window.clearInterval(timer);
  }, [ready, user, load]);

  const move = async (order: TrackedOrder, status: string) => {
    setBusy(order.orderNumber);
    try {
      await updateOrderStatus(order.orderNumber, status);
      await load();
    } catch (err) {
      setError(apiError(err));
    } finally {
      setBusy('');
    }
  };

  if (!ready) return <div className="min-h-screen bg-[#f6f1e7] px-4 py-16 text-center text-stone-900">Opening the kitchen…</div>;

  if (user?.role !== 'admin') {
    return (
      <div className="min-h-screen bg-[#f6f1e7] px-4 py-16 text-center text-stone-900">
        <h1 className="font-display text-5xl tracking-wide">Kitchen</h1>
        <p className="mt-4 text-stone-600">Sign in with the kitchen account to move orders along.</p>
        <Link href="/login" className="mt-6 inline-block rounded-full bg-[#9f1239] px-6 py-3 font-semibold text-white">
          Sign in
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f6f1e7] px-4 py-10 text-stone-900">
      <div className="flex items-end justify-between gap-4">
        <h1 className="font-display text-5xl tracking-wide">Kitchen</h1>
        <button type="button" onClick={() => void load()} className="text-sm font-semibold text-[#9f1239]">
          Refresh
        </button>
      </div>
      {error && <p className="mt-4 text-sm text-[#9f1239]">{error}</p>}
      <div className="mt-8 grid gap-4">
        {orders.length === 0 && <p className="text-stone-600">No orders yet.</p>}
        {orders.map((order) => {
          const upcoming = nextStatus(order);
          const closed = order.status === 'completed' || order.status === 'cancelled';
          return (
            <article key={order.orderNumber} className="rounded-2xl bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-display text-2xl">{order.orderNumber}</h2>
                  <p className="text-sm text-stone-600">
                    {order.customerName} · {order.phone} · {order.orderType}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[#9f1239]">{STATUS_LABEL[order.status]}</p>
                  <p className="text-sm text-stone-600">Pagamento: {paymentLabel(order.paymentMethod)}</p>
                </div>
                <p className="font-bold">{formatMoney(order.totalPrice)}</p>
              </div>
              <ul className="mt-3 text-sm text-stone-700">
                {order.items.map((item, index) => (
                  <li key={`${item.slug}-${item.spice ?? 'plain'}-${index}`}>
                    {item.quantity} × {item.name}{item.spice ? ` · ${item.spice}` : ''}
                  </li>
                ))}
              </ul>
              {order.orderType === 'delivery' && (
                <p className="mt-2 text-sm text-stone-600">{order.address}, {order.city} {order.zipCode}</p>
              )}
              {order.instructions && <p className="mt-1 text-sm text-stone-500">Note: {order.instructions}</p>}
              {!closed && (
                <div className="mt-4 flex gap-2">
                  {upcoming && (
                    <button
                      type="button"
                      disabled={busy === order.orderNumber}
                      onClick={() => void move(order, upcoming)}
                      className="rounded-full bg-[#9f1239] px-4 py-2 text-sm font-semibold text-white disabled:bg-stone-400"
                    >
                      Mark {STATUS_LABEL[upcoming].toLowerCase()}
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={busy === order.orderNumber}
                    onClick={() => void move(order, 'cancelled')}
                    className="rounded-full border border-stone-300 px-4 py-2 text-sm"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}

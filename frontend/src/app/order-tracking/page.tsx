'use client';

import { FormEvent, Suspense, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { io } from 'socket.io-client';
import { api, apiBase, entityId } from '../../lib/api';
import { formatMoney } from '../../lib/money';
import { STATUS_STEPS, statusLabel } from '../../lib/status';
import type { Order } from '../../lib/types';

function TrackingContent() {
  const searchParams = useSearchParams();
  const [orderNumber, setOrderNumber] = useState(searchParams.get('order') || '');
  const [email, setEmail] = useState('');
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState('');

  const loadOrder = async (id: string, customerEmail?: string) => {
    const query = customerEmail ? `?email=${encodeURIComponent(customerEmail)}` : '';
    const data = await api<Order>(`/orders/${id}${query}`);
    setOrder(data);
    return data;
  };

  useEffect(() => {
    const initial = searchParams.get('order');
    if (!initial) return;
    let active = true;
    const query = '';
    api<Order>(`/orders/${initial}${query}`)
      .then((data) => {
        if (active) setOrder(data);
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Could not load order');
        }
      });
    return () => {
      active = false;
    };
  }, [searchParams]);

  useEffect(() => {
    if (!order) return;
    const socket = io(apiBase(), { transports: ['websocket', 'polling'] });
    socket.emit('order:join', { orderId: entityId(order) });
    socket.emit('order:join', { orderId: order.orderNumber });
    socket.on('order:updated', () => {
      loadOrder(order.orderNumber, email || order.customerEmail).catch(() => undefined);
    });
    return () => {
      socket.disconnect();
    };
  }, [order, email]);

  const visibleSteps = useMemo(() => {
    if (!order) return [];
    return STATUS_STEPS.filter((step) => {
      if (order.orderType === 'pickup' && step.key === 'out_for_delivery') {
        return false;
      }
      if (step.key === 'pending_payment' && order.status !== 'pending_payment') {
        return false;
      }
      return true;
    });
  }, [order]);

  const currentIndex = useMemo(() => {
    if (!order) return -1;
    return visibleSteps.findIndex((step) => step.key === order.status);
  }, [order, visibleSteps]);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    try {
      await loadOrder(orderNumber.trim(), email.trim() || undefined);
    } catch (err) {
      setOrder(null);
      setError(err instanceof Error ? err.message : 'Order not found');
    }
  };

  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="text-3xl font-bold">Track your order</h1>
      <form onSubmit={onSubmit} className="mt-6 space-y-3 rounded-2xl bg-white p-6 shadow-sm">
        <input
          value={orderNumber}
          onChange={(event) => setOrderNumber(event.target.value)}
          placeholder="Order number, e.g. TW-12345678"
          className="w-full rounded-xl border border-gray-200 px-3 py-2"
          required
        />
        <input
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="Email used at checkout"
          className="w-full rounded-xl border border-gray-200 px-3 py-2"
        />
        <button type="submit" className="w-full rounded-full bg-red-600 py-3 font-semibold text-white">
          Track order
        </button>
      </form>

      {error && <p className="mt-4 text-red-600">{error}</p>}

      {order && (
        <div className="mt-6 space-y-4">
          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <div className="flex justify-between">
              <div>
                <h2 className="text-xl font-semibold">{order.orderNumber}</h2>
                <p className="text-gray-600">{statusLabel(order.status)}</p>
              </div>
              <p className="text-xl font-bold text-red-600">{formatMoney(order.total)}</p>
            </div>
            <ul className="mt-4 space-y-1 text-sm text-gray-600">
              {order.items.map((item) => (
                <li key={item.name}>
                  {item.name} x{item.quantity}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl bg-white p-6 shadow-sm">
            {visibleSteps.map((step, index) => (
              <div key={step.key} className="mb-3 flex items-center gap-3">
                <span
                  className={`h-3 w-3 rounded-full ${
                    index <= currentIndex ? 'bg-green-500' : 'bg-gray-300'
                  }`}
                />
                <span className={index === currentIndex ? 'font-semibold text-red-600' : ''}>
                  {step.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </main>
  );
}

export default function OrderTrackingPage() {
  return (
    <Suspense fallback={<main className="px-4 py-8">Loading tracking...</main>}>
      <TrackingContent />
    </Suspense>
  );
}

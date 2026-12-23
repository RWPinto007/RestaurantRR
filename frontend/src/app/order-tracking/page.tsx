'use client';

import { FormEvent, Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { STATUS_LABEL, statusSteps, type TrackedOrder } from '../../lib/orders';
import { formatMoney, paymentLabel } from '../../lib/pricing';
import { apiError } from '../../services/api';
import { trackOrder } from '../../services/orderService';

const LABELS: Record<string, string> = {
  ...STATUS_LABEL,
  received: 'Recebida',
  preparing: 'Na cozinha',
  ready: 'Pronta',
  out_for_delivery: 'A caminho',
  completed: 'Entregue',
  cancelled: 'Cancelada',
};

function Tracker() {
  const params = useSearchParams();
  const [orderNumber, setOrderNumber] = useState(params.get('order') ?? '');
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const lookup = async (number: string) => {
    setLoading(true);
    setError('');
    try {
      setOrder(await trackOrder(number.trim()));
    } catch (err) {
      setOrder(null);
      setError(apiError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const initial = params.get('order');
    if (initial) void lookup(initial);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    void lookup(orderNumber);
  };

  const steps = order ? statusSteps(order.orderType) : [];

  return (
    <div className="px-5 py-8">
      <h1 className="font-display text-4xl">Pedidos</h1>
      <form onSubmit={handleSubmit} className="mt-5 flex gap-2">
        <input
          required
          value={orderNumber}
          onChange={(e) => setOrderNumber(e.target.value)}
          placeholder="TW-123456"
          className="field"
        />
        <button type="submit" className="rounded-xl bg-[#d01212] px-4 text-sm font-semibold">
          {loading ? '…' : 'Ver'}
        </button>
      </form>
      {error && <p className="mt-3 text-sm text-red-400">{error}</p>}
      {order && (
        <section className="mt-6 rounded-2xl bg-[#171717] p-5">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="font-display text-2xl">{order.orderNumber}</h2>
              <p className="text-sm text-neutral-400">{order.customerName}</p>
            </div>
            <div className="text-right">
              <p className="text-[#e6c15a]">{formatMoney(order.totalPrice)}</p>
              <p className="text-xs text-neutral-400">{paymentLabel(order.paymentMethod)}</p>
            </div>
          </div>
          <ul className="mt-4 space-y-1 text-sm text-neutral-300">
            {order.items.map((item) => (
              <li key={`${item.slug}-${item.spice ?? ''}`}>
                {item.quantity} × {item.name}{item.spice ? ` · ${item.spice}` : ''}
              </li>
            ))}
          </ul>
          {order.status === 'cancelled' ? (
            <p className="mt-4 font-semibold text-red-400">Esta encomenda foi cancelada.</p>
          ) : (
            <ol className="mt-5 space-y-3">
              {steps.map((step, index) => {
                const current = steps.indexOf(order.status);
                const done = index <= current;
                return (
                  <li key={step} className="flex items-center gap-3 text-sm">
                    <span className={`h-2.5 w-2.5 rounded-full ${done ? 'bg-[#1ec2c2]' : 'bg-neutral-700'}`} />
                    <span className={step === order.status ? 'text-[#e6c15a]' : 'text-neutral-300'}>{LABELS[step]}</span>
                  </li>
                );
              })}
            </ol>
          )}
        </section>
      )}
    </div>
  );
}

export default function OrderTrackingPage() {
  return (
    <Suspense fallback={<div className="px-5 py-16 text-center">A abrir os pedidos…</div>}>
      <Tracker />
    </Suspense>
  );
}

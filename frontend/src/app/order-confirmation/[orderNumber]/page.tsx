'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { api } from '../../../lib/api';
import { formatMoney } from '../../../lib/money';
import { statusLabel } from '../../../lib/status';
import type { Order } from '../../../lib/types';

export default function OrderConfirmationPage() {
  const params = useParams<{ orderNumber: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api<Order>(`/orders/${params.orderNumber}`)
      .then(setOrder)
      .catch((err) => setError(err instanceof Error ? err.message : 'Order not found'));
  }, [params.orderNumber]);

  return (
    <main className="mx-auto max-w-2xl px-4 py-10">
      <div className="rounded-2xl bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-bold">Order placed</h1>
        {error && <p className="mt-4 text-red-600">{error}</p>}
        {order && (
          <>
            <p className="mt-3 text-gray-600">
              Order {order.orderNumber}: {statusLabel(order.status)}
            </p>
            <p className="mt-2 font-semibold">{formatMoney(order.total)}</p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link
                href={`/order-tracking?order=${order.orderNumber}`}
                className="rounded-full bg-red-600 px-5 py-3 text-center font-semibold text-white"
              >
                Track order
              </Link>
              <Link
                href="/menu"
                className="rounded-full border border-gray-200 px-5 py-3 text-center font-semibold"
              >
                Back to menu
              </Link>
            </div>
          </>
        )}
      </div>
    </main>
  );
}

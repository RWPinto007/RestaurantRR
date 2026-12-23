'use client';

import { FormEvent, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../hooks/useAuth';
import { useCart } from '../../hooks/useCart';
import { api, entityId } from '../../lib/api';
import { tokenizeCard } from '../../lib/card';
import { cartTotals, formatMoney } from '../../lib/money';
import type { Order, PaymentMethod } from '../../lib/types';

export default function CheckoutPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { cart, clearCart } = useCart();
  const [orderType, setOrderType] = useState<'delivery' | 'pickup'>('delivery');
  const [promoCode, setPromoCode] = useState('');
  const [methods, setMethods] = useState<PaymentMethod[]>([]);
  const [method, setMethod] = useState('card');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [contact, setContact] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    zipCode: '',
    instructions: '',
  });
  const [card, setCard] = useState({
    cardNumber: '4242424242424242',
    expiryDate: '12/30',
    cvv: '123',
    holderName: '',
  });
  const [walletPhone, setWalletPhone] = useState('');

  useEffect(() => {
    let active = true;
    api<PaymentMethod[]>('/payments/methods')
      .then((data) => {
        if (active) setMethods(data);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!user) return;
    queueMicrotask(() => {
      setContact((prev) => ({
        ...prev,
        name: prev.name || user.name,
        email: prev.email || user.email,
        phone: prev.phone || user.phone || '',
        address: prev.address || user.defaultAddress?.address || '',
        city: prev.city || user.defaultAddress?.city || '',
        zipCode: prev.zipCode || user.defaultAddress?.zipCode || '',
      }));
      setCard((prev) => ({ ...prev, holderName: prev.holderName || user.name }));
    });
  }, [user]);

  const totals = useMemo(
    () => cartTotals(cart, orderType, promoCode),
    [cart, orderType, promoCode],
  );

  const availableMethods = methods.filter((entry) => {
    if (orderType === 'delivery') return entry.id !== 'pay_at_pickup';
    return entry.id !== 'cash_on_delivery';
  });

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (cart.length === 0) {
      setError('Your cart is empty');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const order = await api<Order>('/orders', {
        method: 'POST',
        body: JSON.stringify({
          items: cart.map((item) => ({ menuItemId: item.id, quantity: item.quantity })),
          orderType,
          customerEmail: contact.email,
          promoCode: promoCode || undefined,
          notes: contact.instructions,
          deliveryInfo: {
            name: contact.name,
            phone: contact.phone,
            address: orderType === 'delivery' ? contact.address : undefined,
            city: orderType === 'delivery' ? contact.city : undefined,
            zipCode: orderType === 'delivery' ? contact.zipCode : undefined,
            instructions: contact.instructions,
          },
        }),
      });

      const paymentBody: Record<string, unknown> = {
        orderId: entityId(order),
        method,
        customerEmail: contact.email,
      };

      if (method === 'card') {
        paymentBody.card = tokenizeCard(card);
      }
      if (method === 'mbway') {
        paymentBody.walletPhone = walletPhone;
      }

      const payment = await api<{
        payment: { id?: string; _id?: string };
        requiresConfirmation: boolean;
      }>('/payments', {
        method: 'POST',
        body: JSON.stringify(paymentBody),
      });

      if (payment.requiresConfirmation) {
        await api('/payments/confirm', {
          method: 'POST',
          body: JSON.stringify({
            paymentId: entityId(payment.payment),
            confirmationCode: method === 'mbway' ? '000000' : undefined,
          }),
        });
      }

      clearCart();
      router.push(`/order-confirmation/${order.orderNumber}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Checkout failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-3xl font-bold">Checkout</h1>
      {!user && (
        <p className="mt-3 text-sm text-gray-600">
          Checking out as a guest.{' '}
          <a href="/login?next=/checkout" className="font-semibold text-red-600">
            Sign in
          </a>{' '}
          to save this order to your account.
        </p>
      )}
      <form onSubmit={onSubmit} className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="space-y-6">
          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold">Order type</h2>
            <div className="mt-3 flex gap-4">
              {(['delivery', 'pickup'] as const).map((type) => (
                <label key={type} className="flex items-center gap-2 capitalize">
                  <input
                    type="radio"
                    checked={orderType === type}
                    onChange={() => {
                      setOrderType(type);
                      setMethod(type === 'pickup' ? 'pay_at_pickup' : 'card');
                    }}
                  />
                  {type}
                </label>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold">Contact</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {[
                ['name', 'Full name'],
                ['email', 'Email'],
                ['phone', 'Phone'],
                ...(orderType === 'delivery'
                  ? [
                      ['address', 'Address'],
                      ['city', 'City'],
                      ['zipCode', 'ZIP'],
                    ]
                  : []),
              ].map(([key, label]) => (
                <label key={key} className="text-sm font-medium">
                  {label}
                  <input
                    value={contact[key as keyof typeof contact]}
                    onChange={(event) =>
                      setContact((prev) => ({ ...prev, [key]: event.target.value }))
                    }
                    className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2"
                    required
                  />
                </label>
              ))}
            </div>
            <label className="mt-3 block text-sm font-medium">
              Instructions
              <textarea
                value={contact.instructions}
                onChange={(event) =>
                  setContact((prev) => ({ ...prev, instructions: event.target.value }))
                }
                className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2"
                rows={3}
              />
            </label>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold">Payment method</h2>
            <div className="mt-4 space-y-2">
              {availableMethods.map((entry) => (
                <label
                  key={entry.id}
                  className={`block rounded-xl border p-3 ${
                    method === entry.id ? 'border-red-500 bg-red-50' : 'border-gray-200'
                  }`}
                >
                  <input
                    type="radio"
                    className="mr-2"
                    checked={method === entry.id}
                    onChange={() => setMethod(entry.id)}
                  />
                  <span className="font-semibold">{entry.label}</span>
                  <p className="ml-6 text-sm text-gray-600">{entry.description}</p>
                </label>
              ))}
            </div>

            {method === 'card' && (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <input
                  className="rounded-xl border border-gray-200 px-3 py-2 sm:col-span-2"
                  placeholder="Card number"
                  value={card.cardNumber}
                  onChange={(event) =>
                    setCard((prev) => ({ ...prev, cardNumber: event.target.value }))
                  }
                  required
                />
                <input
                  className="rounded-xl border border-gray-200 px-3 py-2"
                  placeholder="MM/YY"
                  value={card.expiryDate}
                  onChange={(event) =>
                    setCard((prev) => ({ ...prev, expiryDate: event.target.value }))
                  }
                  required
                />
                <input
                  className="rounded-xl border border-gray-200 px-3 py-2"
                  placeholder="CVV"
                  value={card.cvv}
                  onChange={(event) =>
                    setCard((prev) => ({ ...prev, cvv: event.target.value }))
                  }
                  required
                />
                <input
                  className="rounded-xl border border-gray-200 px-3 py-2 sm:col-span-2"
                  placeholder="Name on card"
                  value={card.holderName}
                  onChange={(event) =>
                    setCard((prev) => ({ ...prev, holderName: event.target.value }))
                  }
                  required
                />
                <p className="sm:col-span-2 text-xs text-gray-500">
                  Card numbers are tokenized in the browser. Only brand, last 4 digits, and expiry are sent to the API. Demo card: 4242 4242 4242 4242.
                </p>
              </div>
            )}

            {method === 'mbway' && (
              <input
                className="mt-4 w-full rounded-xl border border-gray-200 px-3 py-2"
                placeholder="MB Way phone number"
                value={walletPhone}
                onChange={(event) => setWalletPhone(event.target.value)}
                required
              />
            )}
          </div>
        </section>

        <aside className="h-fit rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold">Order summary</h2>
          <div className="mt-4 space-y-2">
            {cart.map((item) => (
              <div key={item.id} className="flex justify-between text-sm">
                <span>
                  {item.name} x {item.quantity}
                </span>
                <span>{formatMoney(item.price * item.quantity)}</span>
              </div>
            ))}
          </div>
          <label className="mt-4 block text-sm font-medium">
            Promo code
            <input
              value={promoCode}
              onChange={(event) => setPromoCode(event.target.value)}
              placeholder="WELCOME10"
              className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2"
            />
          </label>
          <div className="mt-4 space-y-1 text-sm">
            <div className="flex justify-between"><span>Subtotal</span><span>{formatMoney(totals.subtotal)}</span></div>
            <div className="flex justify-between"><span>Discount</span><span>-{formatMoney(totals.discount)}</span></div>
            <div className="flex justify-between"><span>Tax</span><span>{formatMoney(totals.tax)}</span></div>
            <div className="flex justify-between"><span>Delivery</span><span>{formatMoney(totals.deliveryFee)}</span></div>
            <div className="flex justify-between border-t pt-2 text-base font-bold"><span>Total</span><span>{formatMoney(totals.total)}</span></div>
          </div>
          {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
          <button
            type="submit"
            disabled={submitting}
            className="mt-6 w-full rounded-full bg-red-600 py-3 font-semibold text-white disabled:opacity-60"
          >
            {submitting ? 'Placing order...' : `Pay ${formatMoney(totals.total)}`}
          </button>
        </aside>
      </form>
    </main>
  );
}

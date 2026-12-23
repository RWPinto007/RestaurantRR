'use client';

import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import BrandMark from '../../components/BrandMark';
import { useAuth } from '../../hooks/useAuth';
import { useCart } from '../../hooks/useCart';
import { formatMoney, PAYMENT_METHODS, quote, type OrderType, type PaymentMethod } from '../../lib/pricing';
import { apiError } from '../../services/api';
import { placeOrder } from '../../services/orderService';

export default function Checkout() {
  const { user } = useAuth();
  return <PaymentScreen key={user?.id ?? 'guest'} name={user?.name ?? ''} email={user?.email ?? ''} />;
}

function PaymentScreen({ name, email }: { name: string; email: string }) {
  const router = useRouter();
  const { cart, subtotal, clear } = useCart();
  const [orderType, setOrderType] = useState<OrderType>('delivery');
  const [paymentMethod, setPaymentMethod] = useState<Exclude<PaymentMethod, 'biometric'>>('mbway');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    customerName: name,
    email,
    phone: '',
    address: '',
    city: '',
    zipCode: '',
  });
  const totals = quote(subtotal, orderType);

  const update = (key: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const order = await placeOrder({
        items: cart.map((line) => ({ slug: line.slug, quantity: line.quantity, spice: line.spice })),
        orderType,
        paymentMethod,
        customerName: form.customerName,
        email: form.email,
        phone: form.phone,
        address: form.address,
        city: form.city,
        zipCode: form.zipCode,
      });
      clear();
      router.push(`/pedido/sucesso?order=${order.orderNumber}&method=${paymentMethod}`);
    } catch (err) {
      setError(apiError(err));
      setSubmitting(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="px-8 py-16 text-center">
        <BrandMark />
        <p className="mt-8 text-neutral-400">O carrinho está vazio.</p>
        <Link href="/menu" className="mt-6 inline-block rounded-full bg-[#d01212] px-6 py-3 font-semibold">Escolher um burger</Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex min-h-screen flex-col px-8 py-10">
      <BrandMark />
      <h1 className="mt-8 text-center font-display text-3xl">Método de pagamento</h1>
      <div className="mt-6 space-y-2" role="radiogroup" aria-label="Método de pagamento">
        {PAYMENT_METHODS.map((method) => {
          const selected = paymentMethod === method.id;
          return (
            <button
              key={method.id}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => setPaymentMethod(method.id)}
              className={`w-full rounded-2xl px-4 py-3 text-left ${selected ? 'bg-[#e6c15a] text-black' : 'bg-[#171717]'}`}
            >
              <span className="block text-sm font-semibold">{method.label}</span>
              {selected && <span className="mt-1 block text-xs leading-relaxed">{method.hint}</span>}
            </button>
          );
        })}
      </div>
      <div className="mt-6 flex justify-center gap-2 text-xs">
        {(['delivery', 'pickup'] as OrderType[]).map((type) => (
          <button
            key={type}
            type="button"
            onClick={() => setOrderType(type)}
            className={`rounded-full px-4 py-2 ${orderType === type ? 'bg-[#e6c15a] text-black' : 'bg-[#171717]'}`}
          >
            {type === 'delivery' ? 'Entrega' : 'Levantar'}
          </button>
        ))}
      </div>
      <div className="mt-4 space-y-3">
        <input required placeholder="Nome" value={form.customerName} onChange={(e) => update('customerName', e.target.value)} className="field" />
        <input required type="email" placeholder="Email" value={form.email} onChange={(e) => update('email', e.target.value)} className="field" />
        <input required minLength={7} placeholder="Telemóvel" value={form.phone} onChange={(e) => update('phone', e.target.value)} className="field" />
        {orderType === 'delivery' && (
          <>
            <input required placeholder="Morada" value={form.address} onChange={(e) => update('address', e.target.value)} className="field" />
            <input required placeholder="Cidade" value={form.city} onChange={(e) => update('city', e.target.value)} className="field" />
            <input required placeholder="Código postal" value={form.zipCode} onChange={(e) => update('zipCode', e.target.value)} className="field" />
          </>
        )}
      </div>
      <p className="mt-4 text-center text-sm text-neutral-300">Total {formatMoney(totals.total)}</p>
      {error && <p className="mt-3 text-center text-sm text-red-400">{error}</p>}
      <button type="submit" disabled={submitting} className="mt-6 w-full rounded-xl border border-white/20 py-3 text-sm disabled:opacity-60">
        {submitting ? 'A confirmar…' : 'Confirmar encomenda'}
      </button>
    </form>
  );
}

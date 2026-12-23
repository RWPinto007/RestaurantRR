'use client';

import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import BrandMark from '../../components/BrandMark';
import { useAuth } from '../../hooks/useAuth';
import { useCart } from '../../hooks/useCart';
import { formatMoney, quote, type OrderType } from '../../lib/pricing';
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
        paymentMethod: 'biometric',
        customerName: form.customerName,
        email: form.email,
        phone: form.phone,
        address: form.address,
        city: form.city,
        zipCode: form.zipCode,
      });
      clear();
      router.push(`/pedido/sucesso?order=${order.orderNumber}`);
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
      <p className="mt-2 text-center text-sm text-neutral-400">
        A confirmação fica registada na encomenda. Não guardamos impressão digital nem número de cartão.
      </p>
      <div className="mx-auto mt-6 flex h-36 w-36 items-center justify-center rounded-3xl bg-[#141414]">
        <Fingerprint />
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
        {submitting ? 'A confirmar…' : 'Confirmar impressão biométrica'}
      </button>
    </form>
  );
}

function Fingerprint() {
  return (
    <svg width="72" height="72" viewBox="0 0 72 72" fill="none" aria-hidden="true">
      <path d="M36 14c-8 0-14 6-14 16" stroke="#1ec2c2" strokeWidth="2" strokeLinecap="round" />
      <path d="M28 18c6-4 14-4 20 2 6 6 6 16 2 24" stroke="#1ec2c2" strokeWidth="2" strokeLinecap="round" />
      <path d="M22 28c2-8 8-14 16-14 10 0 18 8 18 20 0 8-2 16-8 22" stroke="#1ec2c2" strokeWidth="2" strokeLinecap="round" />
      <path d="M30 30c2-4 6-6 10-4 4 2 6 8 4 14-2 6-2 10 0 16" stroke="#1ec2c2" strokeWidth="2" strokeLinecap="round" />
      <path d="M36 28v18" stroke="#1ec2c2" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

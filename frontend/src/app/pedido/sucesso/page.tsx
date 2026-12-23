'use client';

import { Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import BrandMark from '../../../components/BrandMark';
import { PAYMENT_METHODS, type PaymentMethod } from '../../../lib/pricing';

const SUCCESS_COPY: Record<Exclude<PaymentMethod, 'biometric'>, { title: string; body: string }> = {
  mbway: {
    title: 'Pedido MB WAY',
    body: 'A encomenda ficou registada. Aceita o pedido MB WAY no telemóvel que indicaste.',
  },
  multibanco: {
    title: 'Referência Multibanco',
    body: 'A encomenda ficou registada. A entidade e a referência seguem para o telemóvel quando o restaurante as emitir.',
  },
  card: {
    title: 'Pagamento no terminal',
    body: 'A encomenda ficou registada. O cartão é passado na entrega ou no balcão.',
  },
  cash: {
    title: 'Pagamento em dinheiro',
    body: 'A encomenda ficou registada. Pagas em numerário na entrega ou no levantamento.',
  },
};

function Success() {
  const params = useSearchParams();
  const order = params.get('order') ?? '';
  const method = params.get('method');
  const copy = PAYMENT_METHODS.some((item) => item.id === method)
    ? SUCCESS_COPY[method as Exclude<PaymentMethod, 'biometric'>]
    : { title: 'Encomenda registada', body: 'O restaurante confirma o pagamento no método que escolheste.' };

  return (
    <div className="flex min-h-screen flex-col items-center px-8 py-16 text-center">
      <BrandMark />
      <h1 className="mt-12 font-serif text-3xl italic leading-snug">{copy.title}</h1>
      <p className="mt-4 text-sm leading-relaxed text-neutral-300">{copy.body}</p>
      {order && <p className="mt-4 text-sm text-neutral-400">Encomenda {order}</p>}
      <div className="mt-10 flex h-16 w-16 items-center justify-center rounded-full border border-white/30 text-2xl">✓</div>
      <Link
        href={`/pedido/chegada?order=${encodeURIComponent(order)}`}
        className="mt-12 w-full rounded-xl border border-white/20 py-3 text-sm"
      >
        Seguir encomenda
      </Link>
    </div>
  );
}

export default function SuccessPage() {
  return (
    <Suspense fallback={<div className="px-8 py-16 text-center">A confirmar…</div>}>
      <Success />
    </Suspense>
  );
}

'use client';

import { Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import BrandMark from '../../../components/BrandMark';

function Success() {
  const order = useSearchParams().get('order') ?? '';

  return (
    <div className="flex min-h-screen flex-col items-center px-8 py-16 text-center">
      <BrandMark />
      <h1 className="mt-12 font-serif text-3xl italic leading-snug">
        O seu pagamento
        <br />
        foi realizado
        <br />
        com sucesso!
      </h1>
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

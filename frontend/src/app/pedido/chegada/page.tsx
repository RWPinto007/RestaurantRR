'use client';

import { Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import BrandMark from '../../../components/BrandMark';

function Arrival() {
  const order = useSearchParams().get('order') ?? '';

  return (
    <div className="flex min-h-screen flex-col items-center px-8 py-16 text-center">
      <BrandMark />
      <h1 className="mt-12 font-serif text-3xl italic leading-snug">
        A sua encomenda
        <br />
        chegará
        <br />
        dentro de 2
        <br />
        minutos!
      </h1>
      {order && (
        <Link href={`/order-tracking?order=${encodeURIComponent(order)}`} className="mt-4 text-sm text-[#e6c15a]">
          Ver estado {order}
        </Link>
      )}
      <div className="mt-10 text-5xl" aria-hidden="true">☺</div>
      <Link href="/" className="mt-12 w-full rounded-xl border border-white/20 py-3 text-sm">
        Voltar para a página principal
      </Link>
    </div>
  );
}

export default function ArrivalPage() {
  return (
    <Suspense fallback={<div className="px-8 py-16 text-center">A preparar…</div>}>
      <Arrival />
    </Suspense>
  );
}

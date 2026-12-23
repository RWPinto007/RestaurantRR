'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useState } from 'react';
import { useCart, type Spice } from '../../../hooks/useCart';
import { useMenu } from '../../../hooks/useMenu';
import { formatMoney } from '../../../lib/pricing';

const SPICE: { id: Spice; label: string }[] = [
  { id: 'suave', label: 'Suave' },
  { id: 'medio', label: 'Médio' },
  { id: 'picante', label: 'Picante' },
];

export default function BurgerDetail() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const { items } = useMenu();
  const { addToCart } = useCart();
  const item = items.find((entry) => entry.slug === params.slug);
  const [quantity, setQuantity] = useState(1);
  const [spice, setSpice] = useState<Spice>('medio');

  if (!item) {
    return (
      <div className="px-6 py-16 text-center">
        <p>Este burger já não está no menu.</p>
        <Link href="/menu" className="mt-4 inline-block text-[#e6c15a]">Voltar</Link>
      </div>
    );
  }

  const add = () => {
    for (let count = 0; count < quantity; count += 1) {
      addToCart({
        slug: item.slug,
        name: item.name,
        price: item.price,
        image: item.image,
        spice: item.category === 'burgers' ? spice : undefined,
      });
    }
    router.push('/checkout');
  };

  return (
    <div className="px-5 pb-10 pt-6">
      <div className="flex items-center justify-between text-sm text-neutral-400">
        <Link href="/menu">← Menu</Link>
        <span>Detalhe</span>
      </div>
      <div className="relative mx-auto mt-4 h-64 w-full">
        <Image src={item.image} alt={item.name} fill className="object-contain" sizes="360px" priority />
      </div>
      <div className="mt-4 flex items-end justify-between gap-4">
        <h1 className="font-display text-4xl leading-none">{item.name}</h1>
        <p className="text-xl text-[#e6c15a]">{formatMoney(item.price)}</p>
      </div>
      <p className="mt-3 text-sm text-neutral-400">{item.description}</p>
      <div className="mt-6 flex items-center justify-between">
        <span className="text-sm">Quantidade</span>
        <div className="flex items-center gap-4">
          <button type="button" className="h-8 w-8 rounded-full bg-[#171717]" onClick={() => setQuantity((value) => Math.max(1, value - 1))}>−</button>
          <span>{quantity}</span>
          <button type="button" className="h-8 w-8 rounded-full bg-[#171717]" onClick={() => setQuantity((value) => Math.min(20, value + 1))}>+</button>
        </div>
      </div>
      {item.category === 'burgers' && (
        <div className="mt-6">
          <p className="text-sm">Picante</p>
          <input
            type="range"
            min={0}
            max={2}
            step={1}
            value={SPICE.findIndex((level) => level.id === spice)}
            onChange={(e) => setSpice(SPICE[Number(e.target.value)].id)}
            className="mt-3 w-full accent-[#d01212]"
          />
          <div className="mt-1 flex justify-between text-xs text-neutral-500">
            {SPICE.map((level) => (
              <span key={level.id} className={level.id === spice ? 'text-white' : ''}>{level.label}</span>
            ))}
          </div>
        </div>
      )}
      <button type="button" onClick={add} className="mt-8 w-full rounded-full bg-[#d01212] py-4 font-semibold">
        Adicionar ao carrinho
      </button>
    </div>
  );
}

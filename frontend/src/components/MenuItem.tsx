'use client';

import Image from 'next/image';
import Link from 'next/link';
import type { MenuItem as MenuItemData } from '../data/menu';
import { useCart } from '../hooks/useCart';
import { formatMoney } from '../lib/pricing';

export default function MenuItem({ item }: { item: MenuItemData }) {
  const { addToCart } = useCart();

  return (
    <article className="overflow-hidden rounded-2xl bg-[#171717]">
      <Link href={`/menu/${item.slug}`} className="relative block h-36">
        <Image src={item.image} alt={item.name} fill className="object-cover" sizes="180px" />
      </Link>
      <div className="p-3">
        <Link href={`/menu/${item.slug}`}>
          <h3 className="text-sm font-semibold leading-tight">{item.name}</h3>
        </Link>
        <div className="mt-3 flex items-center justify-between">
          <span className="text-sm text-[#e6c15a]">{formatMoney(item.price)}</span>
          <button
            type="button"
            disabled={!item.available}
            aria-label={`Adicionar ${item.name}`}
            onClick={() =>
              addToCart({
                slug: item.slug,
                name: item.name,
                price: item.price,
                image: item.image,
              })
            }
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 text-lg leading-none disabled:opacity-40"
          >
            +
          </button>
        </div>
      </div>
    </article>
  );
}

'use client';

import { useState } from 'react';
import { useCart } from '../hooks/useCart';
import { formatMoney } from '../lib/money';
import type { MenuItem as MenuItemType } from '../lib/types';
import { entityId } from '../lib/api';

export default function MenuItem({ item }: { item: MenuItemType }) {
  const { addToCart } = useCart();
  const [added, setAdded] = useState(false);

  const handleAddToCart = () => {
    addToCart({
      id: entityId(item),
      name: item.title,
      price: item.price,
    });
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1200);
  };

  return (
    <article className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-100">
      <div className="flex h-36 items-center justify-center bg-gradient-to-br from-orange-100 to-red-100 text-4xl">
        {item.category === 'drinks'
          ? '🥤'
          : item.category === 'sides'
            ? '🍟'
            : item.category === 'desserts'
              ? '🍫'
              : '🍔'}
      </div>
      <div className="p-5">
        <div className="mb-2 flex flex-wrap gap-2">
          {item.vegetarian && (
            <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs text-green-700">
              Veggie
            </span>
          )}
          {item.spicy && (
            <span className="rounded-full bg-orange-100 px-2 py-0.5 text-xs text-orange-700">
              Spicy
            </span>
          )}
        </div>
        <h3 className="text-lg font-semibold">{item.title}</h3>
        {item.description && (
          <p className="mt-2 text-sm text-gray-600">{item.description}</p>
        )}
        <div className="mt-4 flex items-center justify-between">
          <span className="text-xl font-bold text-red-600">
            {formatMoney(item.price)}
          </span>
          <button
            type="button"
            onClick={handleAddToCart}
            className="rounded-full bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
          >
            {added ? 'Added' : 'Add to cart'}
          </button>
        </div>
      </div>
    </article>
  );
}

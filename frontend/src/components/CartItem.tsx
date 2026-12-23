'use client';

import Image from 'next/image';
import type { CartLine } from '../hooks/useCart';
import { formatMoney } from '../lib/pricing';

interface CartItemProps {
  item: CartLine;
  onUpdateQuantity: (id: string, quantity: number) => void;
  onRemove: (id: string) => void;
}

export default function CartItem({ item, onUpdateQuantity, onRemove }: CartItemProps) {
  return (
    <div className="flex items-center gap-3 border-b border-white/10 py-4">
      <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg">
        <Image src={item.image} alt="" fill className="object-cover" sizes="64px" />
      </div>
      <div className="min-w-0 flex-1">
        <h3 className="font-semibold">{item.name}</h3>
        <p className="text-xs text-neutral-400">
          {formatMoney(item.price)}
          {item.spice ? ` · ${item.spice}` : ''}
        </p>
      </div>
      <div className="flex items-center gap-2">
        <button type="button" onClick={() => onUpdateQuantity(item.id, item.quantity - 1)} className="h-8 w-8 rounded-full bg-[#222]" aria-label={`Menos ${item.name}`}>−</button>
        <span className="w-4 text-center">{item.quantity}</span>
        <button type="button" onClick={() => onUpdateQuantity(item.id, item.quantity + 1)} className="h-8 w-8 rounded-full bg-[#222]" aria-label={`Mais ${item.name}`}>+</button>
      </div>
      <button type="button" onClick={() => onRemove(item.id)} className="text-xs text-[#e6c15a]">Tirar</button>
    </div>
  );
}

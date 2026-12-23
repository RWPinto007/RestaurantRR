'use client';

import Link from 'next/link';
import CartItem from '../../components/CartItem';
import { useCart } from '../../hooks/useCart';
import { formatMoney, quote } from '../../lib/pricing';

export default function Cart() {
  const { cart, updateQuantity, remove, subtotal } = useCart();
  const totals = quote(subtotal, 'delivery');

  return (
    <div className="px-5 py-8">
      <h1 className="font-display text-4xl">O teu carrinho</h1>
      {cart.length === 0 ? (
        <div className="mt-10 text-center">
          <p className="text-neutral-400">Ainda não escolheste nada.</p>
          <Link href="/menu" className="mt-6 inline-block rounded-full bg-[#d01212] px-6 py-3 font-semibold">Ver o menu</Link>
        </div>
      ) : (
        <>
          <div className="mt-4">
            {cart.map((item) => (
              <CartItem key={item.id} item={item} onUpdateQuantity={updateQuantity} onRemove={remove} />
            ))}
          </div>
          <p className="mt-4 text-sm text-neutral-400">Entrega {formatMoney(totals.deliveryFee)} · total estimado {formatMoney(totals.total)}</p>
          <Link href="/checkout" className="mt-6 block rounded-full bg-[#d01212] py-4 text-center font-semibold">
            Pagamento
          </Link>
        </>
      )}
    </div>
  );
}

'use client';

import Link from 'next/link';
import CartItem from '../../components/CartItem';
import { useCart } from '../../hooks/useCart';
import { cartTotals, formatMoney } from '../../lib/money';

export default function CartPage() {
  const { cart, updateQuantity, removeItem } = useCart();
  const totals = cartTotals(cart, 'pickup');

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-3xl font-bold">Your cart</h1>

      {cart.length === 0 ? (
        <div className="mt-10 rounded-2xl bg-white p-10 text-center shadow-sm">
          <p className="text-lg text-gray-600">Your cart is empty.</p>
          <Link
            href="/menu"
            className="mt-4 inline-block rounded-full bg-red-600 px-6 py-3 font-semibold text-white"
          >
            Browse menu
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 lg:grid-cols-3">
          <div className="rounded-2xl bg-white shadow-sm lg:col-span-2">
            {cart.map((item) => (
              <CartItem
                key={item.id}
                item={item}
                onUpdateQuantity={updateQuantity}
                onRemove={removeItem}
              />
            ))}
          </div>
          <aside className="h-fit rounded-2xl bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold">Summary</h2>
            <div className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>{formatMoney(totals.subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>Tax</span>
                <span>{formatMoney(totals.tax)}</span>
              </div>
              <div className="flex justify-between text-gray-500">
                <span>Delivery</span>
                <span>Calculated at checkout</span>
              </div>
              <div className="flex justify-between border-t pt-2 text-base font-bold">
                <span>Total</span>
                <span>{formatMoney(totals.total)}</span>
              </div>
            </div>
            <Link
              href="/checkout"
              className="mt-6 block rounded-full bg-red-600 py-3 text-center font-semibold text-white"
            >
              Checkout
            </Link>
          </aside>
        </div>
      )}
    </main>
  );
}

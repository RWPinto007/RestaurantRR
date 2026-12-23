'use client';

import { useSyncExternalStore } from 'react';

export type Spice = 'suave' | 'medio' | 'picante';

export interface CartLine {
  id: string;
  slug: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
  spice?: Spice;
}

const STORAGE_KEY = 'tw-cart';
const serverCart: CartLine[] = [];
const listeners = new Set<() => void>();
let memory: CartLine[] | null = null;

function emit() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function readCart(): CartLine[] {
  if (memory) return memory;
  if (typeof window === 'undefined') return serverCart;
  memory = [];
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return memory;
  try {
    const parsed = JSON.parse(raw) as CartLine[];
    if (Array.isArray(parsed)) {
      memory = parsed
        .filter((line) => line.slug && line.name)
        .map((line) => ({
          ...line,
          id: line.id || (line.spice ? `${line.slug}:${line.spice}` : line.slug),
        }));
    }
  } catch {
    localStorage.removeItem(STORAGE_KEY);
  }
  return memory;
}

function writeCart(next: CartLine[]) {
  memory = next;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  emit();
}

export function useCart() {
  const cart = useSyncExternalStore(subscribe, readCart, () => serverCart);
  const count = cart.reduce((sum, line) => sum + line.quantity, 0);
  const subtotal = cart.reduce((sum, line) => sum + line.price * line.quantity, 0);

  return {
    cart,
    count,
    subtotal,
    addToCart(item: Omit<CartLine, 'quantity' | 'id'>) {
      const id = item.spice ? `${item.slug}:${item.spice}` : item.slug;
      const current = readCart();
      const existing = current.find((line) => line.id === id);
      const next = existing
        ? current.map((line) => (line.id === id ? { ...line, quantity: line.quantity + 1 } : line))
        : [...current, { ...item, id, quantity: 1 }];
      writeCart(next);
    },
    updateQuantity(id: string, quantity: number) {
      const current = readCart();
      writeCart(
        quantity < 1
          ? current.filter((line) => line.id !== id)
          : current.map((line) => (line.id === id ? { ...line, quantity } : line)),
      );
    },
    remove(id: string) {
      writeCart(readCart().filter((line) => line.id !== id));
    },
    clear() {
      writeCart([]);
    },
  };
}

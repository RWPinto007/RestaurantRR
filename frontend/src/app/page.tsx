'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import MenuItem from '../components/MenuItem';
import { api } from '../lib/api';
import type { MenuItem as MenuItemType } from '../lib/types';

export default function Home() {
  const [featured, setFeatured] = useState<MenuItemType[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    api<MenuItemType[]>('/menu/featured')
      .then(setFeatured)
      .catch(() => setError('Menu is unavailable until the API is running.'));
  }, []);

  return (
    <main>
      <section className="bg-gradient-to-r from-red-600 to-orange-500 px-4 py-16 text-white">
        <div className="mx-auto max-w-4xl text-center">
          <p className="mb-3 text-sm uppercase tracking-[0.2em]">Est. neighborhood grill</p>
          <h1 className="text-4xl font-bold sm:text-5xl">Tio Waldner&apos;s Burger</h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg">
            Fresh burgers, fast pickup, and delivery. Install the app on your phone and order in a few taps.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/menu"
              className="rounded-full bg-white px-8 py-3 font-semibold text-red-600"
            >
              View menu
            </Link>
            <Link
              href="/order-tracking"
              className="rounded-full border-2 border-white px-8 py-3 font-semibold"
            >
              Track order
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <h2 className="mb-8 text-center text-3xl font-bold">Featured burgers</h2>
        {error && <p className="mb-6 text-center text-red-600">{error}</p>}
        <div className="grid gap-6 md:grid-cols-3">
          {featured.map((item) => (
            <MenuItem key={item.id || item._id} item={item} />
          ))}
        </div>
      </section>

      <section className="bg-white px-4 py-12">
        <div className="mx-auto grid max-w-5xl gap-6 md:grid-cols-3">
          {[
            ['Order on web or phone', 'The same cart works in the browser and as an installed mobile app.'],
            ['Pay your way', 'Card, Apple Pay, Google Pay, PayPal, MB Way, cash, or pay at pickup.'],
            ['Live tracking', 'Follow kitchen status from confirmed to delivered.'],
          ].map(([title, text]) => (
            <div key={title} className="rounded-2xl bg-stone-50 p-6">
              <h3 className="text-lg font-semibold">{title}</h3>
              <p className="mt-2 text-gray-600">{text}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}

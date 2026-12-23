'use client';

import { useEffect, useMemo, useState } from 'react';
import MenuItem from '../../components/MenuItem';
import { api } from '../../lib/api';
import type { MenuItem as MenuItemType } from '../../lib/types';

const CATEGORIES = ['all', 'burgers', 'sides', 'drinks', 'desserts'] as const;

export default function MenuPage() {
  const [items, setItems] = useState<MenuItemType[]>([]);
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('all');
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api<MenuItemType[]>('/menu')
      .then(setItems)
      .catch(() => setError('Could not load the menu. Start the API and try again.'));
  }, []);

  const filtered = useMemo(() => {
    return items.filter((item) => {
      const matchesCategory = category === 'all' || item.category === category;
      const haystack = `${item.title} ${item.description || ''}`.toLowerCase();
      return matchesCategory && haystack.includes(query.toLowerCase());
    });
  }, [items, category, query]);

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-3xl font-bold">Menu</h1>
      <p className="mt-2 text-gray-600">Search, filter, and add items to your cart.</p>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search burgers, sides, drinks..."
          className="flex-1 rounded-xl border border-gray-200 bg-white px-4 py-3"
        />
      </div>

      <div className="mt-4 flex gap-2 overflow-x-auto pb-2">
        {CATEGORIES.map((entry) => (
          <button
            key={entry}
            type="button"
            onClick={() => setCategory(entry)}
            className={`rounded-full px-4 py-2 text-sm font-semibold capitalize ${
              category === entry ? 'bg-red-600 text-white' : 'bg-white text-gray-700'
            }`}
          >
            {entry}
          </button>
        ))}
      </div>

      {error && <p className="mt-6 text-red-600">{error}</p>}

      {filtered.length === 0 && !error ? (
        <p className="mt-8 text-center text-gray-600">No menu items match that search.</p>
      ) : (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <MenuItem key={item.id || item._id} item={item} />
          ))}
        </div>
      )}
    </main>
  );
}

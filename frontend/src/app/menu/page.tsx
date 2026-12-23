'use client';

import { useMemo, useState } from 'react';
import MenuItem from '../../components/MenuItem';
import { CATEGORIES, type MenuCategory } from '../../data/menu';
import { useMenu } from '../../hooks/useMenu';

export default function Menu() {
  const { items } = useMenu();
  const [active, setActive] = useState<MenuCategory>('burgers');
  const [query, setQuery] = useState('');

  const visible = useMemo(
    () =>
      items.filter((item) => {
        const matchesCategory = item.category === active;
        const matchesQuery = item.name.toLowerCase().includes(query.trim().toLowerCase());
        return matchesCategory && matchesQuery;
      }),
    [items, active, query],
  );

  return (
    <div className="px-5 pb-8 pt-8">
      <p className="text-xs uppercase tracking-[0.25em] text-neutral-500">Tio Waldner&apos;s</p>
      <h1 className="mt-2 font-display text-4xl leading-none">
        Qual é o teu
        <br />
        burger favorito?
      </h1>
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Pesquisar"
        className="field mt-6"
      />
      <div className="mt-5 flex justify-between gap-3">
        {CATEGORIES.map((category) => (
          <button
            key={category.id}
            type="button"
            onClick={() => setActive(category.id)}
            className={`flex-1 rounded-full py-2 text-xs font-semibold ${
              active === category.id ? 'bg-[#e6c15a] text-black' : 'bg-[#171717] text-neutral-300'
            }`}
          >
            {category.label}
          </button>
        ))}
      </div>
      <div className="mt-6 grid grid-cols-2 gap-4">
        {visible.map((item) => (
          <MenuItem key={item.slug} item={item} />
        ))}
      </div>
      {visible.length === 0 && <p className="mt-10 text-center text-sm text-neutral-500">Nada com esse nome.</p>}
    </div>
  );
}

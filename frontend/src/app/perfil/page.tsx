'use client';

import Link from 'next/link';
import { useAuth } from '../../hooks/useAuth';
import { SHOP } from '../../data/menu';

export default function Profile() {
  const { user, logout } = useAuth();

  return (
    <div className="px-6 py-10">
      <h1 className="font-display text-4xl">Perfil</h1>
      {user ? (
        <div className="mt-6 space-y-3 text-sm">
          <p className="text-lg">{user.name}</p>
          <p className="text-neutral-400">{user.email}</p>
          {user.role === 'admin' && (
            <Link href="/kitchen" className="block text-[#e6c15a]">Abrir a cozinha</Link>
          )}
          <button type="button" onClick={logout} className="mt-4 rounded-full border border-white/20 px-4 py-2">
            Sair
          </button>
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          <p className="text-neutral-400">Entra para guardar as tuas encomendas.</p>
          <Link href="/login" className="block rounded-full bg-[#d01212] py-3 text-center font-semibold">Entrar</Link>
          <Link href="/register" className="block text-center text-sm text-[#e6c15a]">Criar conta</Link>
        </div>
      )}
      <p className="mt-10 text-sm text-neutral-500">{SHOP.address}<br />{SHOP.hours}<br />{SHOP.phone}</p>
    </div>
  );
}

'use client';

import { ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import BottomNav from './BottomNav';

const HIDDEN = ['/login', '/register', '/checkout', '/kitchen', '/pedido'];

export default function SiteShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const showNav = pathname === '/menu' || pathname.startsWith('/menu/') || pathname === '/cart' || pathname === '/order-tracking' || pathname === '/perfil';
  const bare = pathname === '/' || HIDDEN.some((path) => pathname === path || pathname.startsWith(`${path}/`));

  return (
    <div className="flex min-h-screen justify-center bg-black">
      <div className={`relative min-h-screen w-full max-w-[430px] bg-[#0c0c0c] ${showNav && !bare ? 'pb-20' : ''}`}>
        {children}
        {showNav && <BottomNav />}
      </div>
    </div>
  );
}

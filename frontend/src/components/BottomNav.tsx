'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCart } from '../hooks/useCart';

const items = [
  { href: '/', label: 'Início', icon: HomeIcon },
  { href: '/menu', label: 'Comidas', icon: FoodIcon },
  { href: '/cart', label: 'Cesto', icon: BasketIcon, badge: true },
  { href: '/order-tracking', label: 'Pedidos', icon: BagIcon },
  { href: '/perfil', label: 'Perfil', icon: UserIcon },
];

export default function BottomNav() {
  const pathname = usePathname();
  const { count } = useCart();

  return (
    <nav className="fixed bottom-0 left-1/2 z-30 flex w-full max-w-[430px] -translate-x-1/2 justify-around border-t border-white/10 bg-[#0c0c0c] px-2 py-3 text-[11px] text-neutral-400">
      {items.map((item) => {
        const active = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
        const Icon = item.icon;
        return (
          <Link key={item.href} href={item.href} className={`flex flex-col items-center gap-1 ${active ? 'text-[#e6c15a]' : ''}`}>
            <span className="relative">
              <Icon />
              {item.badge && count > 0 && (
                <span className="absolute -right-2 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#d01212] px-1 text-[10px] font-semibold text-white">
                  {count > 9 ? '9+' : count}
                </span>
              )}
            </span>
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

function HomeIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1v-9.5Z" />
    </svg>
  );
}

function FoodIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M4 10h16M6 10c0 5 2.2 8 6 8s6-3 6-8M8 6c.8 1.2 2.2 2 4 2s3.2-.8 4-2" />
    </svg>
  );
}

function BasketIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M6 9h12l-1.2 11H7.2L6 9Z" />
      <path d="M9 9V7.5A3 3 0 0 1 12 4.5 3 3 0 0 1 15 7.5V9" />
      <path d="M4 9h16" />
    </svg>
  );
}

function BagIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M6 8h12l-1 12H7L6 8Z" />
      <path d="M9 8V7a3 3 0 0 1 6 0v1" />
    </svg>
  );
}

function UserIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <circle cx="12" cy="8" r="3" />
      <path d="M5 19c1.4-3 3.8-4.5 7-4.5S17.6 16 19 19" />
    </svg>
  );
}

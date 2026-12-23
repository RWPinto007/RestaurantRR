'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '../hooks/useAuth';
import { useCart } from '../hooks/useCart';

const LINKS = [
  { href: '/', label: 'Home' },
  { href: '/menu', label: 'Menu' },
  { href: '/order-tracking', label: 'Track' },
  { href: '/contact', label: 'Contact' },
];

export default function Header() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const { itemCount } = useCart();

  return (
    <header className="sticky top-0 z-30 border-b border-red-100 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="text-lg font-bold text-red-600 sm:text-2xl">
          Tio Waldner&apos;s Burger
        </Link>
        <nav className="hidden items-center gap-5 md:flex">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={
                pathname === link.href
                  ? 'font-semibold text-red-600'
                  : 'text-gray-600 hover:text-red-600'
              }
            >
              {link.label}
            </Link>
          ))}
          <Link href="/cart" className="text-gray-600 hover:text-red-600">
            Cart ({itemCount})
          </Link>
          {user ? (
            <>
              <Link href="/orders" className="text-gray-600 hover:text-red-600">
                Orders
              </Link>
              {user.role === 'admin' && (
                <Link href="/admin" className="text-gray-600 hover:text-red-600">
                  Kitchen
                </Link>
              )}
              <Link href="/profile" className="text-gray-600 hover:text-red-600">
                {user.name.split(' ')[0]}
              </Link>
              <button
                type="button"
                onClick={logout}
                className="text-gray-600 hover:text-red-600"
              >
                Logout
              </button>
            </>
          ) : (
            <Link
              href={pathname === '/checkout' ? '/login?next=/checkout' : '/login'}
              className="rounded-full bg-red-600 px-4 py-2 text-sm font-semibold text-white"
            >
              Sign in
            </Link>
          )}
        </nav>
        <Link
          href="/cart"
          className="rounded-full bg-red-600 px-3 py-1 text-sm font-semibold text-white md:hidden"
        >
          Cart {itemCount}
        </Link>
      </div>
    </header>
  );
}

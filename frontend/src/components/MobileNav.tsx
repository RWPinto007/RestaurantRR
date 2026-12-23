'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '../hooks/useAuth';
import { useCart } from '../hooks/useCart';

export default function MobileNav() {
  const pathname = usePathname();
  const { user } = useAuth();
  const { itemCount } = useCart();

  const links = [
    { href: '/', label: 'Home' },
    { href: '/menu', label: 'Menu' },
    { href: '/cart', label: `Cart${itemCount ? ` (${itemCount})` : ''}` },
    { href: '/order-tracking', label: 'Track' },
    {
      href: user ? '/profile' : pathname === '/checkout' ? '/login?next=/checkout' : '/login',
      label: user ? 'Account' : 'Sign in',
    },
  ];

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-gray-200 bg-white md:hidden">
      <ul className="grid grid-cols-5">
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className={`flex h-14 items-center justify-center text-xs font-medium ${
                pathname === link.href ? 'text-red-600' : 'text-gray-600'
              }`}
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

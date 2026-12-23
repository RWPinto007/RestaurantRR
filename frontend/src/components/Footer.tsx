import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="mt-16 bg-gray-900 px-4 py-8 text-center text-sm text-white">
      <p>&copy; {new Date().getFullYear()} Tio Waldner&apos;s Burger</p>
      <div className="mt-3 flex justify-center gap-4">
        <Link href="/menu">Menu</Link>
        <Link href="/contact">Contact</Link>
        <Link href="/order-tracking">Track order</Link>
      </div>
    </footer>
  );
}

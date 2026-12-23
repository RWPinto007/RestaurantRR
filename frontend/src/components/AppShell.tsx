'use client';

import Header from './Header';
import Footer from './Footer';
import MobileNav from './MobileNav';
import ServiceWorkerRegister from './ServiceWorkerRegister';

export default function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-stone-50 text-gray-900">
      <ServiceWorkerRegister />
      <Header />
      <div className="flex-1 pb-4">{children}</div>
      <div className="pb-20 md:pb-0">
        <Footer />
      </div>
      <MobileNav />
    </div>
  );
}

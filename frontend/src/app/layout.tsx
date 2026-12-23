import type { Metadata } from 'next';
import { Nunito, Oswald, Playfair_Display } from 'next/font/google';
import SiteShell from '../components/SiteShell';
import { SHOP } from '../data/menu';
import './globals.css';

const display = Oswald({
  variable: '--font-oswald',
  subsets: ['latin'],
});

const body = Nunito({
  variable: '--font-nunito',
  subsets: ['latin'],
});

const serif = Playfair_Display({
  variable: '--font-playfair',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: SHOP.name,
  description: 'Pede o teu burger favorito para entrega ou levantamento.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt" suppressHydrationWarning>
      <body
        className={`${display.variable} ${body.variable} ${serif.variable} antialiased`}
        suppressHydrationWarning
      >
        <SiteShell>{children}</SiteShell>
      </body>
    </html>
  );
}

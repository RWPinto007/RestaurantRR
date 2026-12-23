import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Tio Waldner's Burger",
    short_name: "Tio Waldner's",
    description: 'Order burgers for delivery or pickup.',
    start_url: '/',
    display: 'standalone',
    background_color: '#fafaf9',
    theme_color: '#dc2626',
    icons: [
      {
        src: '/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
        purpose: 'any',
      },
    ],
  };
}

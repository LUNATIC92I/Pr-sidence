import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Présidence de la République du Tchad',
    short_name: 'Présidence Tchad',
    start_url: '/fr',
    display: 'standalone',
    background_color: '#071D36',
    theme_color: '#071D36',
    icons: [{ src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' }],
  };
}

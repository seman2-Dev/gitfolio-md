import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Gitfolio.md — GitHub Profile & README Builder',
    short_name: 'Gitfolio.md',
    description:
      'Build a professional GitHub profile README with banners, repository cards, statistics and social links — no Markdown wrangling required.',
    start_url: '/',
    display: 'standalone',
    background_color: '#fafafa',
    theme_color: '#fafafa',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
  };
}

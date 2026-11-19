import type { Metadata, Viewport } from 'next';
import { PageThemeProvider } from '@/components/PageTheme';
// Next.js processes global CSS imports at build time; TypeScript has no module declaration for them.
// @ts-ignore
import './globals.css';

const TITLE = 'Gitfolio.md — GitHub Profile & README Builder';
const DESCRIPTION =
  'Build a professional GitHub profile README with banners, repository cards, statistics and social links — no Markdown wrangling required.';

export const metadata: Metadata = {
  metadataBase: new URL('https://gitfolio.md'),
  title: TITLE,
  description: DESCRIPTION,
  icons: {
    icon: [
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/icon.png', type: 'image/png', sizes: '96x96' },
    ],
  },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    siteName: 'Gitfolio.md',
    type: 'website',
    images: [{ url: '/og.png', width: 1200, height: 630, alt: 'Gitfolio.md — GitHub profile README builder' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description: DESCRIPTION,
    images: ['/og.png'],
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#fafafa',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-paper font-sans text-ink antialiased">
        <PageThemeProvider>{children}</PageThemeProvider>
      </body>
    </html>
  );
}

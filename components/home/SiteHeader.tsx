'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Logo } from '@/components/Logo';
import { PageThemeToggle } from '@/components/PageTheme';
import { ScrollProgress } from '@/components/home/ScrollProgress';

const LINKS = [
  { href: '#designs', label: 'Designs' },
  { href: '#features', label: 'Features' },
  { href: '#how', label: 'How it works' },
];

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <>
      <ScrollProgress />
      <header className="sticky top-0 z-50">
        <div
          aria-hidden="true"
          className={`header-scrim ${scrolled ? 'opacity-100' : 'opacity-0'}`}
        />
        <div className="relative mx-auto max-w-6xl px-4 pt-3">
          <div
            className={`flex items-center justify-between gap-3 rounded-2xl border px-3 py-2 transition-all duration-300 ${
              scrolled
                ? 'border-ink/10 bg-paper/80 shadow-[0_18px_40px_-30px_rgba(9,9,11,0.55)] backdrop-blur-xl'
                : 'border-transparent bg-paper/40 backdrop-blur-md'
            }`}
          >
            <Link
              href="/"
              aria-label="Gitfolio.md home"
              className="rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
            >
              <Logo className="[&>svg]:h-8 [&>svg]:w-8" />
            </Link>

            <nav className="flex items-center gap-1 text-sm" aria-label="Main">
              {LINKS.map((link) => (
                <a key={link.href} href={link.href} className="nav-link hidden rounded-lg px-3 py-2 text-ink/65 sm:block">
                  {link.label}
                </a>
              ))}
              <span className="mx-1 hidden h-5 w-px bg-ink/10 sm:block" aria-hidden="true" />
              <PageThemeToggle />
              <Link href="/builder" className="btn-accent btn-colorful ml-1 hidden sm:inline-flex">
                Open builder
              </Link>
              <button
                type="button"
                aria-label={open ? 'Close menu' : 'Open menu'}
                aria-expanded={open}
                aria-controls="mobile-nav"
                onClick={() => setOpen((value) => !value)}
                className="ml-1 grid h-9 w-9 place-items-center rounded-lg border border-ink/15 bg-card text-ink/70 transition hover:text-ink sm:hidden"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current stroke-2" aria-hidden="true">
                  {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
                </svg>
              </button>
            </nav>
          </div>

          {open ? (
            <div
              id="mobile-nav"
              className="mt-2 rounded-2xl border border-ink/10 bg-paper/95 p-2 shadow-soft backdrop-blur-xl sm:hidden"
            >
              <nav aria-label="Mobile" className="flex flex-col">
                {LINKS.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className="rounded-xl px-3 py-2.5 text-sm font-medium text-ink/75 transition hover:bg-ink/5 hover:text-ink"
                  >
                    {link.label}
                  </a>
                ))}
                <Link
                  href="/builder"
                  onClick={() => setOpen(false)}
                  className="btn-accent btn-colorful mt-1 !py-2.5"
                >
                  Open builder
                </Link>
              </nav>
            </div>
          ) : null}
        </div>
      </header>
    </>
  );
}

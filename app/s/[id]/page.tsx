'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { loadShortLink } from '@/lib/api';

/** Resolves a short share link, then hands the design to the builder. */
export default function ShortLinkPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      const id = String(params.id ?? '');
      const cfg = await loadShortLink(id);
      if (!alive) return;
      if (!cfg) return setFailed(true);
      try {
        localStorage.setItem('gitfolio:cfg:v1', JSON.stringify(cfg));
      } catch {
        /* storage blocked: the builder will fall back to defaults */
      }
      router.replace('/builder');
    })();
    return () => {
      alive = false;
    };
  }, [params.id, router]);

  return (
    <main className="grid min-h-screen place-items-center p-6 text-center">
      {failed ? (
        <div className="max-w-sm space-y-3">
          <h1 className="font-display text-2xl font-semibold">Link not found</h1>
          <p className="text-sm text-ink/60">This share link doesn’t exist or the server isn’t reachable right now.</p>
          <Link href="/builder" className="btn-primary">
            Open the builder
          </Link>
        </div>
      ) : (
        <p className="text-sm text-ink/60">Opening shared design…</p>
      )}
    </main>
  );
}

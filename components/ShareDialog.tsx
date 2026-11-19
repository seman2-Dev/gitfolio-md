'use client';

import { useEffect, useRef, useState } from 'react';
import type { Config } from '@/lib/types';
import { createShortLink } from '@/lib/api';
import { longShareLink } from '@/lib/share';
import { copyText } from '@/lib/clipboard';

export function ShareDialog({ cfg, onClose }: { cfg: Config; onClose: () => void }) {
  const [link, setLink] = useState('');
  const [kind, setKind] = useState<'loading' | 'short' | 'long'>('loading');
  const [copied, setCopied] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      const origin = window.location.origin;
      const id = await createShortLink(cfg);
      if (!alive) return;
      if (id) {
        setLink(`${origin}/s/${id}`);
        setKind('short');
      } else {
        setLink(longShareLink(cfg, origin));
        setKind('long');
      }
    })();
    return () => {
      alive = false;
    };
    // The dialog snapshots the design at the moment it opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-ink/50 p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-labelledby="share-title" className="w-full max-w-lg space-y-4 rounded-2xl bg-card p-5 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="share-title" className="font-display text-xl font-semibold">
              Share this design
            </h2>
            <p className="mt-1 text-sm text-ink/60">Anyone with the link can open the builder with your sections, theme and content, then edit their own copy.</p>
          </div>
          <button ref={closeRef} type="button" aria-label="Close" onClick={onClose} className="grid h-8 w-8 place-items-center rounded-lg text-ink/60 hover:bg-ink/5">
            ✕
          </button>
        </div>

        {kind === 'loading' ? (
          <p className="rounded-lg bg-paper px-3 py-3 text-sm text-ink/60">Creating link…</p>
        ) : (
          <>
            <div className="flex gap-2">
              <input readOnly aria-label="Share link" value={link} onFocus={(e) => e.currentTarget.select()} className="field-input font-mono text-xs" />
              <button
                type="button"
                className="btn-accent shrink-0"
                onClick={async () => {
                  const ok = await copyText(link);
                  setCopied(ok);
                  if (ok) setTimeout(() => setCopied(false), 1500);
                }}
              >
                {copied ? 'Copied ✓' : 'Copy'}
              </button>
            </div>
            <p className="text-xs text-ink/55">
              {kind === 'short'
                ? 'Short link saved on the server.'
                : 'This link stores the whole design inside the URL, so it works without a server. Short links switch on automatically once the backend is connected.'}
            </p>
          </>
        )}
      </div>
    </div>
  );
}

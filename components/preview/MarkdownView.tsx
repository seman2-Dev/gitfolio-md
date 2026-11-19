'use client';

import { useMemo, useState } from 'react';
import type { Config } from '@/lib/types';
import { SECTION_META } from '@/lib/defaults';
import { generateReadme, sectionMarkdown } from '@/lib/markdown';
import { copyText } from '@/lib/clipboard';

export function MarkdownView({ cfg }: { cfg: Config }) {
  const [mode, setMode] = useState<'full' | 'sections'>('full');
  const [copied, setCopied] = useState<string | null>(null);
  const full = useMemo(() => generateReadme(cfg), [cfg]);
  const parts = useMemo(
    () => cfg.sections.filter((s) => s.enabled).map((s) => ({ s, md: sectionMarkdown(cfg, s).trim() })).filter((x) => x.md),
    [cfg],
  );

  async function copy(key: string, text: string) {
    const ok = await copyText(text);
    setCopied(ok ? key : null);
    if (ok) setTimeout(() => setCopied((c) => (c === key ? null : c)), 1500);
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="inline-flex rounded-lg bg-ink/5 p-0.5 text-sm" role="tablist" aria-label="Markdown view">
          {(['full', 'sections'] as const).map((m) => (
            <button
              key={m}
              role="tab"
              aria-selected={mode === m}
              onClick={() => setMode(m)}
              className={`rounded-md px-3 py-1 font-medium transition ${mode === m ? 'bg-card shadow-sm' : 'text-ink/60 hover:text-ink'}`}
            >
              {m === 'full' ? 'Full README' : 'By section'}
            </button>
          ))}
        </div>
        <span className="text-xs text-ink/50">{full.split('\n').length} lines · live</span>
      </div>

      {mode === 'full' ? (
        <div className="relative">
          <button type="button" className="btn-ghost absolute right-2 top-2 !px-2.5 !py-1 text-xs" onClick={() => copy('full', full)}>
            {copied === 'full' ? 'Copied ✓' : 'Copy'}
          </button>
          <pre className="scroll-thin max-h-[70vh] overflow-auto rounded-xl border border-ink/10 bg-[#0d1117] p-4 pr-20 font-mono text-xs leading-relaxed text-[#c9d1d9]">
            <code>{full}</code>
          </pre>
        </div>
      ) : (
        <ul className="space-y-3">
          {parts.map(({ s, md }) => (
            <li key={s.id} className="overflow-hidden rounded-xl border border-ink/10 bg-card">
              <div className="flex items-center justify-between border-b border-ink/10 bg-paper px-3 py-1.5">
                <span className="text-sm font-medium">
                  {SECTION_META[s.type].icon} {SECTION_META[s.type].label}
                </span>
                <button type="button" className="text-xs font-medium text-accent hover:underline" onClick={() => copy(s.id, md)}>
                  {copied === s.id ? 'Copied ✓' : 'Copy'}
                </button>
              </div>
              <pre className="scroll-thin max-h-56 overflow-auto bg-[#0d1117] p-3 font-mono text-xs leading-relaxed text-[#c9d1d9]">
                <code>{md}</code>
              </pre>
            </li>
          ))}
          {parts.length === 0 ? <li className="text-sm text-ink/50">Nothing to show — enable a section first.</li> : null}
        </ul>
      )}
    </div>
  );
}

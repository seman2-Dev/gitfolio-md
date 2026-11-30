'use client';

import { useState } from 'react';

export type PreviewSet = {
  banner: string;
  stats: string;
  languages: string;
};

/**
 * The bento "Live preview" tile. It renders real generated SVGs and can be switched between the
 * GitHub light and dark palettes so visitors can try the thing the product actually does.
 */
export function PreviewBento({ light, dark }: { light: PreviewSet; dark: PreviewSet }) {
  const [mode, setMode] = useState<'light' | 'dark'>('light');
  const set = mode === 'light' ? light : dark;
  const isDark = mode === 'dark';

  return (
    <div
      className={`overflow-hidden rounded-2xl border transition-colors duration-500 ${
        isDark ? 'border-white/10 bg-[#0d1117]' : 'border-ink/10 bg-white'
      }`}
    >
      <div
        className={`flex items-center gap-1.5 border-b px-3 py-2 ${
          isDark ? 'border-white/10 bg-[#161b22]' : 'border-[#d0d7de] bg-[#f6f8fa]'
        }`}
      >
        <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" aria-hidden="true" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" aria-hidden="true" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" aria-hidden="true" />
        <span
          className={`ml-2 hidden truncate rounded-md px-2 py-0.5 font-mono text-[10px] sm:block ${
            isDark ? 'bg-white/10 text-white/60' : 'bg-black/5 text-[#656d76]'
          }`}
        >
          github.com/mona
        </span>

        <div
          className={`ml-auto flex rounded-full p-0.5 ${isDark ? 'bg-white/10' : 'bg-black/5'}`}
          role="group"
          aria-label="Preview palette"
        >
          {(
            [
              ['light', 'Light'],
              ['dark', 'Dark'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={mode === id}
              onClick={() => setMode(id)}
              className={`rounded-full px-2.5 py-1 text-[10px] font-semibold transition ${
                mode === id
                  ? isDark
                    ? 'bg-[#e6edf3] text-[#0d1117] shadow-sm'
                    : 'bg-white text-[#1f2328] shadow-sm'
                  : isDark
                    ? 'text-white/60 hover:text-white'
                    : 'text-[#656d76] hover:text-[#1f2328]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div key={mode} className="preview-swap space-y-2.5 p-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={set.banner} alt={`Banner preview in the GitHub ${mode} palette`} className="w-full rounded-lg" loading="lazy" />
        <div className="grid grid-cols-2 gap-2.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={set.stats} alt={`Statistics card preview in the GitHub ${mode} palette`} className="w-full rounded-lg" loading="lazy" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={set.languages} alt={`Languages card preview in the GitHub ${mode} palette`} className="w-full rounded-lg" loading="lazy" />
        </div>
      </div>
    </div>
  );
}

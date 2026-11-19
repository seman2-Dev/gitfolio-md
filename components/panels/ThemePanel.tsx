'use client';

import { SectionTitle, Select, Toggle } from '../ui';
import { COLOR_KEYS, DEFAULT_THEME, PRESETS, resolveTheme } from '@/lib/themes';
import type { Colors } from '@/lib/types';
import type { PanelProps } from './types';

const COLOR_LABELS: Record<keyof Colors, string> = {
  bg: 'Background',
  bg2: 'Background 2',
  text: 'Text',
  muted: 'Muted text',
  accent: 'Accent',
  border: 'Border',
};

export function ThemePanel({ cfg, update }: PanelProps) {
  const t = cfg.theme;
  const resolved = resolveTheme(t);
  const setTheme = (p: Partial<typeof t>) => update((c) => ({ ...c, theme: { ...c.theme, ...p } }));
  const hasOverrides = Object.keys(t.overrides).length > 0;

  return (
    <div className="space-y-5">
      <section className="panel-card space-y-3">
        <SectionTitle>Theme gallery</SectionTitle>
        <div className="grid grid-cols-2 gap-2">
          {PRESETS.map((p) => {
            const active = t.preset === p.id;
            return (
              <button
                key={p.id}
                type="button"
                aria-pressed={active}
                onClick={() => setTheme({ preset: p.id, overrides: {} })}
                className={`overflow-hidden rounded-lg border text-left transition ${
                  active ? 'border-accent ring-2 ring-accent/25' : 'border-ink/15 hover:border-ink/30'
                }`}
              >
                <div
                  className="flex h-12 items-end gap-1 p-2"
                  style={{ background: `linear-gradient(135deg, #${p.colors.bg}, #${p.colors.bg2})` }}
                >
                  <span className="h-2 w-8 rounded-full" style={{ background: `#${p.colors.accent}` }} />
                  <span className="h-2 w-5 rounded-full" style={{ background: `#${p.colors.muted}` }} />
                  <span className="h-2 w-3 rounded-full" style={{ background: `#${p.colors.border}` }} />
                </div>
                <div className="flex items-center justify-between bg-card px-2.5 py-1.5 text-xs">
                  <span className="font-medium">{p.name}</span>
                  <span className="text-ink/45">{p.mode}</span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <section className="panel-card space-y-3">
        <SectionTitle
          aside={
            hasOverrides ? (
              <button type="button" className="text-xs font-medium text-accent hover:underline" onClick={() => setTheme({ overrides: {} })}>
                Reset colours
              </button>
            ) : null
          }
        >
          Custom colours
        </SectionTitle>
        <div className="grid grid-cols-2 gap-x-3 gap-y-2.5">
          {COLOR_KEYS.map((k) => (
            <label key={k} className="flex items-center gap-2 text-sm">
              <input
                type="color"
                aria-label={COLOR_LABELS[k]}
                value={`#${resolved.colors[k]}`}
                onChange={(e) => setTheme({ overrides: { ...t.overrides, [k]: e.target.value.replace('#', '').toLowerCase() } })}
                className="h-8 w-8 shrink-0 cursor-pointer rounded-md border border-ink/15 bg-card p-0.5"
              />
              <span className="min-w-0 flex-1 truncate">{COLOR_LABELS[k]}</span>
            </label>
          ))}
        </div>
        <div className="flex items-center justify-between rounded-lg bg-paper px-3 py-2">
          <span className="text-sm">Gradient background</span>
          <Toggle checked={t.gradient} onChange={(v) => setTheme({ gradient: v })} label="Gradient background" />
        </div>
      </section>

      <section className="panel-card space-y-4">
        <SectionTitle>Shape &amp; type</SectionTitle>
        <div className="space-y-1.5">
          <label htmlFor="t-font" className="block text-xs font-semibold uppercase tracking-wide text-ink/60">
            Font
          </label>
          <Select id="t-font" value={t.font} onChange={(e) => setTheme({ font: e.target.value as typeof t.font })}>
            <option value="sans">Sans-serif</option>
            <option value="serif">Serif</option>
            <option value="mono">Monospace</option>
          </Select>
        </div>
        <div className="space-y-1.5">
          <label htmlFor="t-radius" className="flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-ink/60">
            <span>Corner radius</span>
            <span className="font-mono normal-case text-ink/50">{t.radius}px</span>
          </label>
          <input id="t-radius" type="range" min={0} max={32} value={t.radius} onChange={(e) => setTheme({ radius: Number(e.target.value) })} className="w-full accent-accent" />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="t-border" className="flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-ink/60">
            <span>Border width</span>
            <span className="font-mono normal-case text-ink/50">{t.borderWidth}px</span>
          </label>
          <input id="t-border" type="range" min={0} max={6} value={t.borderWidth} onChange={(e) => setTheme({ borderWidth: Number(e.target.value) })} className="w-full accent-accent" />
        </div>
        <button
          type="button"
          className="btn-ghost w-full"
          onClick={() => setTheme({ ...DEFAULT_THEME, overrides: {} })}
        >
          Reset theme
        </button>
      </section>
    </div>
  );
}

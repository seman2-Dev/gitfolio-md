'use client';

import { useState } from 'react';
import { IconButton, SectionTitle, Select, TextInput, Toggle } from '../ui';
import { SECTION_META, SECTION_ORDER, newSection } from '@/lib/defaults';
import type { SectionType } from '@/lib/types';
import { templateThumb } from '@/lib/thumbs';
import type { PanelProps } from './types';

export function SectionsPanel({ cfg, update, data }: PanelProps) {
  const [dragId, setDragId] = useState<string | null>(null);
  const [overId, setOverId] = useState<string | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [adding, setAdding] = useState<SectionType>('custom');

  const move = (from: number, to: number) =>
    update((c) => {
      if (to < 0 || to >= c.sections.length || from === to) return c;
      const next = [...c.sections];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return { ...c, sections: next };
    });

  const patch = (id: string, p: Partial<(typeof cfg.sections)[number]>) =>
    update((c) => ({ ...c, sections: c.sections.map((s) => (s.id === id ? { ...s, ...p } : s)) }));

  const enabledCount = cfg.sections.filter((s) => s.enabled).length;

  return (
    <div className="space-y-4">
      <div className="panel-card space-y-1">
        <SectionTitle aside={<span className="text-xs text-ink/50">{enabledCount} on</span>}>README sections</SectionTitle>
        <p className="text-sm text-ink/60">Switch sections on or off, drag to reorder, and pick a design for each one.</p>
      </div>

      <ul className="space-y-2">
        {cfg.sections.map((s, i) => {
          const meta = SECTION_META[s.type];
          const open = openId === s.id;
          return (
            <li
              key={s.id}
              draggable
              onDragStart={(e) => {
                setDragId(s.id);
                e.dataTransfer.effectAllowed = 'move';
              }}
              onDragOver={(e) => {
                e.preventDefault();
                if (overId !== s.id) setOverId(s.id);
              }}
              onDragLeave={() => setOverId((o) => (o === s.id ? null : o))}
              onDrop={(e) => {
                e.preventDefault();
                const from = cfg.sections.findIndex((x) => x.id === dragId);
                if (from >= 0) move(from, i);
                setDragId(null);
                setOverId(null);
              }}
              onDragEnd={() => {
                setDragId(null);
                setOverId(null);
              }}
              className={`rounded-xl border bg-card shadow-soft transition ${
                overId === s.id && dragId !== s.id ? 'border-accent ring-2 ring-accent/20' : 'border-ink/10'
              } ${dragId === s.id ? 'opacity-50' : ''} ${s.enabled ? '' : 'bg-card/60'}`}
            >
              <div className="flex items-center gap-2 px-2.5 py-2">
                <span className="cursor-grab select-none px-1 text-ink/30" aria-hidden="true" title="Drag to reorder">
                  ⠿
                </span>
                <Toggle checked={s.enabled} onChange={(v) => patch(s.id, { enabled: v })} label={`Include ${meta.label}`} />
                <button
                  type="button"
                  className="flex min-w-0 flex-1 items-center gap-2 text-left"
                  onClick={() => setOpenId(open ? null : s.id)}
                  aria-expanded={open}
                >
                  <span aria-hidden="true">{meta.icon}</span>
                  <span className={`truncate text-sm font-medium ${s.enabled ? '' : 'text-ink/45'}`}>{meta.label}</span>
                </button>
                <IconButton label="Move up" onClick={() => move(i, i - 1)} disabled={i === 0}>
                  ↑
                </IconButton>
                <IconButton label="Move down" onClick={() => move(i, i + 1)} disabled={i === cfg.sections.length - 1}>
                  ↓
                </IconButton>
              </div>

              {open ? (
                <div className="space-y-3 border-t border-ink/10 px-3 py-3">
                  <p className="text-xs text-ink/55">{meta.description}</p>
                  <div className="space-y-1.5">
                    <span className="block text-xs font-semibold uppercase tracking-wide text-ink/60">Design</span>
                    <div className="grid grid-cols-2 gap-2">
                      {meta.templates.map((t) => {
                        const thumb = templateThumb(s.type, t.id, cfg, data);
                        const active = s.template === t.id;
                        return (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => patch(s.id, { template: t.id })}
                            aria-pressed={active}
                            className={`overflow-hidden rounded-lg border text-left text-sm transition ${
                              s.type === 'banner' ? 'col-span-2' : ''
                            } ${active ? 'border-accent bg-accent-soft font-medium ring-2 ring-accent/20' : 'border-ink/15 bg-card hover:border-ink/30'}`}
                          >
                            {thumb ? (
                              <span className="checker grid h-24 place-items-center overflow-hidden bg-[#8b8b8b]/10 p-2">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={thumb} alt="" loading="lazy" className="max-h-full max-w-full object-contain" />
                              </span>
                            ) : null}
                            <span className="block px-3 py-2">{t.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  {meta.heading ? (
                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold uppercase tracking-wide text-ink/60" htmlFor={`h-${s.id}`}>
                        Heading
                      </label>
                      <TextInput
                        id={`h-${s.id}`}
                        value={s.heading ?? ''}
                        placeholder={meta.heading}
                        maxLength={80}
                        onChange={(e) => patch(s.id, { heading: e.target.value || undefined })}
                      />
                    </div>
                  ) : null}
                  <div className="flex justify-end">
                    <button
                      type="button"
                      className="text-xs font-medium text-red-600 hover:underline"
                      onClick={() => update((c) => ({ ...c, sections: c.sections.filter((x) => x.id !== s.id) }))}
                    >
                      Remove section
                    </button>
                  </div>
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>

      <div className="panel-card space-y-2">
        <span className="block text-xs font-semibold uppercase tracking-wide text-ink/60">Add a section</span>
        <div className="flex gap-2">
          <Select aria-label="Section type" value={adding} onChange={(e) => setAdding(e.target.value as SectionType)}>
            {SECTION_ORDER.map((t) => (
              <option key={t} value={t}>
                {SECTION_META[t].icon} {SECTION_META[t].label}
              </option>
            ))}
          </Select>
          <button
            type="button"
            className="btn-primary shrink-0"
            onClick={() => update((c) => ({ ...c, sections: [...c.sections, newSection(adding)].slice(0, 40) }))}
          >
            Add
          </button>
        </div>
      </div>
    </div>
  );
}

'use client';

import { useState } from 'react';
import { Field, SectionTitle, Select, TextArea, TextInput } from '../ui';
import { KNOWN_SKILLS, skillInfo } from '@/lib/skills';
import { uid } from '@/lib/defaults';
import { parseGithubInput } from '@/lib/github-input';
import type { ExperienceItem } from '@/lib/types';
import type { PanelProps } from './types';

export function ContentPanel({ cfg, update, data, loadRepo }: PanelProps) {
  const [skill, setSkill] = useState('');
  const [repoInput, setRepoInput] = useState('');
  const [repoBusy, setRepoBusy] = useState(false);
  const [repoError, setRepoError] = useState<string | null>(null);

  const addSkill = (raw: string) => {
    const name = raw.trim();
    if (!name) return;
    const canonical = skillInfo(name).name;
    update((c) =>
      c.skills.some((s) => s.toLowerCase() === canonical.toLowerCase()) ? c : { ...c, skills: [...c.skills, canonical].slice(0, 40) },
    );
    setSkill('');
  };

  async function addRepo() {
    setRepoError(null);
    const target = parseGithubInput(repoInput);
    if (target.kind === 'invalid') return setRepoError(target.reason);
    if (target.kind === 'user') return setRepoError('Paste a repository (owner/repo or a repository URL).');
    if (cfg.repos.some((r) => r.toLowerCase() === target.fullName.toLowerCase())) return setRepoError('Already added.');
    if (cfg.repos.length >= 12) return setRepoError('You can feature up to 12 repositories.');
    setRepoBusy(true);
    const err = await loadRepo(target.fullName);
    setRepoBusy(false);
    // Keep the entry even if the lookup failed (e.g. rate limit) — the card falls back to placeholders.
    update((c) => ({ ...c, repos: [...c.repos, target.fullName] }));
    setRepoInput('');
    if (err) setRepoError(`Added, but details couldn’t be loaded: ${err}`);
  }

  const setExp = (id: string, p: Partial<ExperienceItem>) =>
    update((c) => ({ ...c, experience: c.experience.map((e) => (e.id === id ? { ...e, ...p } : e)) }));

  const suggestions = KNOWN_SKILLS.filter((k) => !cfg.skills.some((s) => s.toLowerCase() === k.name.toLowerCase())).slice(0, 14);

  return (
    <div className="space-y-5">
      <section className="panel-card space-y-3">
        <SectionTitle>Banner text</SectionTitle>
        <Field label="Title" htmlFor="b-title" hint="Leave empty to use your display name.">
          <TextInput id="b-title" value={cfg.banner.title} maxLength={80} placeholder={cfg.profile.name || 'Your Name'} onChange={(e) => update((c) => ({ ...c, banner: { ...c.banner, title: e.target.value } }))} />
        </Field>
        <Field label="Subtitle" htmlFor="b-sub" hint="Leave empty to use your tagline.">
          <TextInput id="b-sub" value={cfg.banner.subtitle} maxLength={160} placeholder={cfg.profile.tagline} onChange={(e) => update((c) => ({ ...c, banner: { ...c.banner, subtitle: e.target.value } }))} />
        </Field>
      </section>

      <section className="panel-card space-y-3">
        <SectionTitle aside={<span className="text-xs text-ink/50">{cfg.skills.length}/40</span>}>Skills &amp; technologies</SectionTitle>
        <div className="flex gap-2">
          <TextInput
            aria-label="Add a skill"
            value={skill}
            maxLength={40}
            placeholder="e.g. Rust"
            onChange={(e) => setSkill(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addSkill(skill);
              }
            }}
          />
          <button type="button" className="btn-primary shrink-0" onClick={() => addSkill(skill)} disabled={!skill.trim()}>
            Add
          </button>
        </div>
        <ul className="flex flex-wrap gap-1.5">
          {cfg.skills.map((s) => (
            <li key={s}>
              <button
                type="button"
                title="Remove"
                onClick={() => update((c) => ({ ...c, skills: c.skills.filter((x) => x !== s) }))}
                className="group inline-flex items-center gap-1.5 rounded-full border border-ink/15 bg-card px-2.5 py-1 text-xs hover:border-red-400/60 hover:bg-red-500/10"
              >
                <span className="h-2 w-2 rounded-full" style={{ background: `#${skillInfo(s).color}`, boxShadow: '0 0 0 1px rgba(0,0,0,.15)' }} />
                {s}
                <span className="text-ink/35 group-hover:text-red-500" aria-hidden="true">✕</span>
                <span className="sr-only">Remove {s}</span>
              </button>
            </li>
          ))}
        </ul>
        {suggestions.length ? (
          <div className="space-y-1.5">
            <span className="block text-xs font-semibold uppercase tracking-wide text-ink/50">Quick add</span>
            <div className="flex flex-wrap gap-1.5">
              {suggestions.map((k) => (
                <button key={k.name} type="button" onClick={() => addSkill(k.name)} className="rounded-full border border-dashed border-ink/25 px-2.5 py-1 text-xs text-ink/70 hover:border-accent hover:text-accent">
                  + {k.name}
                </button>
              ))}
            </div>
          </div>
        ) : null}
      </section>

      <section className="panel-card space-y-3">
        <SectionTitle aside={<span className="text-xs text-ink/50">{cfg.repos.length}/12</span>}>Featured repositories</SectionTitle>
        <div className="flex gap-2">
          <TextInput
            aria-label="Repository URL or owner/repo"
            value={repoInput}
            placeholder="owner/repo or https://github.com/owner/repo"
            onChange={(e) => setRepoInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                void addRepo();
              }
            }}
            spellCheck={false}
          />
          <button type="button" className="btn-primary shrink-0" onClick={addRepo} disabled={repoBusy || !repoInput.trim()}>
            {repoBusy ? '…' : 'Add'}
          </button>
        </div>
        {repoError ? (
          <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
            {repoError}
          </p>
        ) : null}
        <ul className="space-y-1.5">
          {cfg.repos.map((r, i) => {
            const info = data.repos[r.toLowerCase()];
            return (
              <li key={r} className="flex items-center gap-2 rounded-lg border border-ink/10 bg-card px-2.5 py-1.5">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-mono text-xs">{r}</p>
                  <p className="truncate text-xs text-ink/50">{info ? `★ ${info.stars} · ${info.language ?? 'no language'}` : 'details not loaded'}</p>
                </div>
                <button
                  type="button"
                  aria-label={`Move ${r} up`}
                  disabled={i === 0}
                  className="grid h-7 w-7 place-items-center rounded-md text-ink/50 hover:bg-ink/5 disabled:opacity-30"
                  onClick={() =>
                    update((c) => {
                      const n = [...c.repos];
                      [n[i - 1], n[i]] = [n[i], n[i - 1]];
                      return { ...c, repos: n };
                    })
                  }
                >
                  ↑
                </button>
                <button
                  type="button"
                  aria-label={`Remove ${r}`}
                  className="grid h-7 w-7 place-items-center rounded-md text-ink/50 hover:bg-ink/5 hover:text-red-600"
                  onClick={() => update((c) => ({ ...c, repos: c.repos.filter((x) => x !== r) }))}
                >
                  ✕
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="panel-card space-y-3">
        <SectionTitle
          aside={
            <button
              type="button"
              className="text-sm font-medium text-accent hover:underline"
              onClick={() =>
                update((c) => ({
                  ...c,
                  experience: [...c.experience, { id: uid(), kind: 'work', title: '', org: '', period: '', description: '' } as ExperienceItem].slice(0, 20),
                }))
              }
            >
              + Add entry
            </button>
          }
        >
          Experience &amp; education
        </SectionTitle>
        {cfg.experience.length === 0 ? <p className="text-sm text-ink/50">No entries yet.</p> : null}
        <ul className="space-y-3">
          {cfg.experience.map((e) => (
            <li key={e.id} className="space-y-2 rounded-lg border border-ink/10 bg-card p-2.5">
              <div className="flex gap-2">
                <Select aria-label="Type" className="!w-32 shrink-0" value={e.kind} onChange={(ev) => setExp(e.id, { kind: ev.target.value === 'education' ? 'education' : 'work' })}>
                  <option value="work">Work</option>
                  <option value="education">Education</option>
                </Select>
                <TextInput aria-label="Title" placeholder={e.kind === 'work' ? 'Role' : 'Degree'} value={e.title} maxLength={100} onChange={(ev) => setExp(e.id, { title: ev.target.value })} />
                <button type="button" aria-label="Remove entry" className="grid h-9 w-8 shrink-0 place-items-center rounded-md text-ink/50 hover:bg-ink/5 hover:text-red-600" onClick={() => update((c) => ({ ...c, experience: c.experience.filter((x) => x.id !== e.id) }))}>
                  ✕
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <TextInput aria-label="Organization" placeholder={e.kind === 'work' ? 'Company' : 'School'} value={e.org} maxLength={100} onChange={(ev) => setExp(e.id, { org: ev.target.value })} />
                <TextInput aria-label="Period" placeholder="2021 – Present" value={e.period} maxLength={40} onChange={(ev) => setExp(e.id, { period: ev.target.value })} />
              </div>
              <TextInput aria-label="Description" placeholder="One line about it (optional)" value={e.description} maxLength={300} onChange={(ev) => setExp(e.id, { description: ev.target.value })} />
            </li>
          ))}
        </ul>
      </section>

      <section className="panel-card space-y-3">
        <SectionTitle>Custom section</SectionTitle>
        <TextArea aria-label="Custom Markdown" rows={7} className="font-mono text-xs" value={cfg.customMarkdown} maxLength={6000} onChange={(e) => update((c) => ({ ...c, customMarkdown: e.target.value }))} />
        <p className="text-xs text-ink/50">Shown when the “Custom Section” is enabled in the Sections tab.</p>
      </section>

      <section className="panel-card space-y-3">
        <SectionTitle>Image host</SectionTitle>
        <Field label="Base URL" htmlFor="base-url" hint="Where Gitfolio.md’s image endpoints are hosted. The generated Markdown points to this address.">
          <TextInput id="base-url" value={cfg.baseUrl} placeholder="https://your-domain.com" onChange={(e) => update((c) => ({ ...c, baseUrl: e.target.value.trim() }))} spellCheck={false} />
        </Field>
      </section>
    </div>
  );
}

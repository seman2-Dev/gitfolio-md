'use client';

import { useState } from 'react';
import { Field, SectionTitle, Select, TextArea, TextInput } from '../ui';
import { PLATFORMS, platformOf, sanitizeUrl } from '@/lib/socials';
import { uid } from '@/lib/defaults';
import type { PanelProps } from './types';

export function ProfilePanel({ cfg, update, importUser }: PanelProps) {
  const [input, setInput] = useState(cfg.profile.username);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState(false);

  const p = cfg.profile;
  const set = (k: keyof typeof p, v: string) => update((c) => ({ ...c, profile: { ...c.profile, [k]: v } }));

  async function runImport() {
    setBusy(true);
    setError(null);
    setOk(false);
    const err = await importUser(input);
    setBusy(false);
    if (err) setError(err);
    else setOk(true);
  }

  return (
    <div className="space-y-5">
      <section className="panel-card space-y-3">
        <SectionTitle>Import from GitHub</SectionTitle>
        <Field label="Username or profile URL" htmlFor="gh-input">
          <div className="flex gap-2">
            <TextInput
              id="gh-input"
              value={input}
              placeholder="octocat or https://github.com/octocat"
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') void runImport();
              }}
              spellCheck={false}
              autoCapitalize="off"
              autoComplete="off"
            />
            <button type="button" className="btn-accent shrink-0" onClick={runImport} disabled={busy || !input.trim()}>
              {busy ? 'Fetching…' : 'Import'}
            </button>
          </div>
        </Field>
        {error ? (
          <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
            {error}
          </p>
        ) : null}
        {ok ? (
          <p role="status" className="rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
            Imported public data. Anything GitHub doesn’t share stays editable below.
          </p>
        ) : (
          <p className="text-xs text-ink/50">
            Fills in your name, bio, location, company, website, top languages and your most-starred repositories. You can
            edit everything afterwards.
          </p>
        )}
      </section>

      <section className="panel-card space-y-3">
        <SectionTitle>About you</SectionTitle>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Username" htmlFor="f-username">
            <TextInput id="f-username" value={p.username} onChange={(e) => set('username', e.target.value.trim())} maxLength={39} placeholder="octocat" />
          </Field>
          <Field label="Display name" htmlFor="f-name">
            <TextInput id="f-name" value={p.name} onChange={(e) => set('name', e.target.value)} maxLength={80} placeholder="Ada Lovelace" />
          </Field>
        </div>
        <Field label="Tagline" htmlFor="f-tagline">
          <TextInput id="f-tagline" value={p.tagline} onChange={(e) => set('tagline', e.target.value)} maxLength={160} placeholder="Full-stack developer · Open-source enthusiast" />
        </Field>
        <Field label="Bio" htmlFor="f-bio" hint="Shown in the About Me section. Markdown is allowed.">
          <TextArea id="f-bio" rows={4} value={p.bio} onChange={(e) => set('bio', e.target.value)} maxLength={1200} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Location" htmlFor="f-loc">
            <TextInput id="f-loc" value={p.location} onChange={(e) => set('location', e.target.value)} maxLength={80} />
          </Field>
          <Field label="Company" htmlFor="f-company">
            <TextInput id="f-company" value={p.company} onChange={(e) => set('company', e.target.value)} maxLength={80} />
          </Field>
          <Field label="Email" htmlFor="f-email">
            <TextInput id="f-email" type="email" value={p.email} onChange={(e) => set('email', e.target.value)} maxLength={120} />
          </Field>
          <Field label="Website" htmlFor="f-site">
            <TextInput id="f-site" value={p.website} onChange={(e) => set('website', e.target.value)} maxLength={200} placeholder="https://yoursite.dev" />
          </Field>
        </div>
      </section>

      <section className="panel-card space-y-3">
        <SectionTitle>Highlights</SectionTitle>
        <p className="-mt-1 text-xs text-ink/50">Used by the “Highlights” design of About Me. Leave a line empty to hide it.</p>
        <Field label="🔭 Working on" htmlFor="f-working">
          <TextInput id="f-working" value={p.working} onChange={(e) => set('working', e.target.value)} maxLength={120} />
        </Field>
        <Field label="🌱 Learning" htmlFor="f-learning">
          <TextInput id="f-learning" value={p.learning} onChange={(e) => set('learning', e.target.value)} maxLength={120} />
        </Field>
        <Field label="💬 Ask me about" htmlFor="f-askme">
          <TextInput id="f-askme" value={p.askMe} onChange={(e) => set('askMe', e.target.value)} maxLength={120} />
        </Field>
        <Field label="⚡ Fun fact" htmlFor="f-fun">
          <TextInput id="f-fun" value={p.funFact} onChange={(e) => set('funFact', e.target.value)} maxLength={160} />
        </Field>
      </section>

      <section className="panel-card space-y-3">
        <SectionTitle
          aside={
            <button
              type="button"
              className="text-sm font-medium text-accent hover:underline"
              onClick={() =>
                update((c) => ({ ...c, socials: [...c.socials, { id: uid(), platform: 'github', url: '' }].slice(0, 20) }))
              }
            >
              + Add link
            </button>
          }
        >
          Social &amp; portfolio links
        </SectionTitle>
        {cfg.socials.length === 0 ? <p className="text-sm text-ink/50">No links yet.</p> : null}
        <ul className="space-y-2">
          {cfg.socials.map((s) => {
            const invalid = s.url.trim() !== '' && !sanitizeUrl(s.url);
            return (
              <li key={s.id} className="flex items-start gap-2">
                <Select
                  aria-label="Platform"
                  className="!w-32 shrink-0"
                  value={s.platform}
                  onChange={(e) =>
                    update((c) => ({ ...c, socials: c.socials.map((x) => (x.id === s.id ? { ...x, platform: e.target.value } : x)) }))
                  }
                >
                  {PLATFORMS.map((pl) => (
                    <option key={pl.id} value={pl.id}>
                      {pl.label}
                    </option>
                  ))}
                </Select>
                <div className="min-w-0 flex-1">
                  <TextInput
                    aria-label={`${platformOf(s.platform).label} URL`}
                    aria-invalid={invalid}
                    value={s.url}
                    placeholder={platformOf(s.platform).placeholder}
                    onChange={(e) =>
                      update((c) => ({ ...c, socials: c.socials.map((x) => (x.id === s.id ? { ...x, url: e.target.value } : x)) }))
                    }
                    className={invalid ? '!border-red-400' : ''}
                  />
                  {invalid ? <p className="mt-1 text-xs text-red-600">Enter a valid http(s) URL.</p> : null}
                </div>
                <button
                  type="button"
                  aria-label="Remove link"
                  className="mt-1 grid h-7 w-7 shrink-0 place-items-center rounded-md text-ink/50 hover:bg-ink/5 hover:text-red-600"
                  onClick={() => update((c) => ({ ...c, socials: c.socials.filter((x) => x.id !== s.id) }))}
                >
                  ✕
                </button>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}

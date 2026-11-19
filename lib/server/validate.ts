import 'server-only';
import { z } from 'zod';
import { queryToTheme } from '../themes';
import type { ThemeSettings } from '../types';
import { isValidLogin, isValidRepoPart } from '../github-input';
import { SECTION_META } from '../defaults';
import { PLATFORMS } from '../socials';
import { HttpError } from './github';

/** GitHub username. */
export const loginSchema = z.string().refine(isValidLogin, 'Invalid GitHub username');

/** `owner/repo` — URLs are deliberately not accepted here. */
export const repoSchema = z
  .string()
  .max(140)
  .transform((s, ctx) => {
    const parts = s.split('/');
    if (parts.length !== 2 || !isValidLogin(parts[0]) || !isValidRepoPart(parts[1])) {
      ctx.addIssue({ code: 'custom', message: 'Use owner/repo' });
      return z.NEVER;
    }
    return { owner: parts[0], name: parts[1] };
  });

const text = (max: number) => z.string().max(max).transform((s) => s.replace(/[\u0000-\u001F\u007F]/g, ' ').trim());

const templateFor = (type: keyof typeof SECTION_META) => {
  const ids = SECTION_META[type].templates.map((t) => t.id) as [string, ...string[]];
  return z.enum(ids).catch(ids[0]);
};

export const bannerQuery = z.object({
  title: text(60).default(''),
  subtitle: text(120).default(''),
  template: templateFor('banner'),
});
export const cardQuery = z.object({ repo: repoSchema, template: templateFor('repos') });
export const statsQuery = z.object({ user: loginSchema, template: templateFor('stats') });
export const languagesQuery = z.object({ user: loginSchema, template: templateFor('languages') });
export const activityQuery = z.object({ user: loginSchema, template: templateFor('activity') });
export const trophiesQuery = z.object({ user: loginSchema, template: templateFor('trophies') });
export const visitorsQuery = z.object({ id: loginSchema, template: templateFor('visitors') });

const platformIds = PLATFORMS.map((p) => p.id) as [string, ...string[]];
export const typingQuery = z.object({
  /** Lines separated by "|". */
  lines: text(300).default(''),
  size: z.coerce.number().int().min(14).max(40).catch(24),
});
export const dividerQuery = z.object({ shape: z.enum(['line', 'wave', 'dots']).catch('line') });
export const socialQuery = z.object({ p: z.enum(platformIds) });

export const shareIdSchema = z.string().regex(/^[A-Za-z0-9_-]{6,32}$/);

/** Parses the URL query with a schema; any failure becomes a 400 with a short message. */
export function parseQuery<S extends z.ZodType>(req: Request, schema: S): { data: z.output<S>; theme: ThemeSettings } {
  const sp = new URL(req.url).searchParams;
  const raw: Record<string, string> = {};
  for (const [k, v] of sp) if (!(k in raw) && v.length <= 300) raw[k] = v; // first value wins, bounded length
  const result = schema.safeParse(raw);
  if (!result.success) {
    const first = result.error.issues[0];
    const field = first?.path.join('.') || 'request';
    throw new HttpError(400, `Invalid ${field}: ${first?.message ?? 'bad value'}`);
  }
  return { data: result.data, theme: queryToTheme((k) => sp.get(k)) };
}

/** Theme options from the query string (validated and clamped; never throws). */
export function themeFromRequest(req: Request): ThemeSettings {
  const sp = new URL(req.url).searchParams;
  return queryToTheme((k) => sp.get(k));
}

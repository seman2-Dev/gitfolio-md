/**
 * Client-side data layer.
 *
 * Every call first tries Gitfolio.md's own backend (`/api/...`) and falls back to the
 * public GitHub REST API directly from the browser. That keeps the frontend fully usable
 * on its own, and means the backend can be dropped in later without touching any UI code.
 */
import type { Config, RepoInfo } from './types';
import { sanitizeConfig } from './config';
import { isValidLogin, isValidRepoPart } from './github-input';
import { buildBundle, toRepoInfo } from './github-map';
import type { GhRepo, GhUser, UserBundle } from './github-map';

const GITHUB = 'https://api.github.com';

export class ApiError extends Error {
  constructor(message: string, public status = 0) {
    super(message);
  }
}

async function tryBackend<T>(path: string, init?: RequestInit): Promise<T | null> {
  try {
    const res = await fetch(path, { ...init, headers: { Accept: 'application/json', ...(init?.headers ?? {}) } });
    if (!res.ok) {
      // A real backend error (e.g. 404 user not found) is meaningful; a missing route is not.
      if (res.headers.get('content-type')?.includes('application/json')) {
        const body = (await res.json().catch(() => null)) as { error?: string } | null;
        if (body?.error && (res.status === 400 || res.status === 404)) throw new ApiError(body.error, res.status);
      }
      return null;
    }
    if (!res.headers.get('content-type')?.includes('application/json')) return null;
    return (await res.json()) as T;
  } catch (e) {
    if (e instanceof ApiError) throw e;
    return null;
  }
}

async function github<T>(path: string): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${GITHUB}${path}`, { headers: { Accept: 'application/vnd.github+json' } });
  } catch {
    throw new ApiError('Could not reach GitHub. Check your connection and try again.');
  }
  if (res.status === 404) throw new ApiError('Not found on GitHub.', 404);
  if (res.status === 403 || res.status === 429) {
    throw new ApiError('GitHub rate limit reached. Wait a few minutes, or enter the details manually.', res.status);
  }
  if (!res.ok) throw new ApiError(`GitHub returned an error (${res.status}).`, res.status);
  return (await res.json()) as T;
}

export async function fetchUser(login: string): Promise<UserBundle> {
  if (!isValidLogin(login)) throw new ApiError('That is not a valid GitHub username.');
  const viaBackend = await tryBackend<UserBundle>(`/api/github/user/${encodeURIComponent(login)}`);
  if (viaBackend) return viaBackend;

  const [u, repos] = await Promise.all([
    github<GhUser>(`/users/${encodeURIComponent(login)}`),
    github<GhRepo[]>(`/users/${encodeURIComponent(login)}/repos?per_page=100&sort=updated`),
  ]);
  return buildBundle(u, repos);
}

export async function fetchRepo(fullName: string): Promise<RepoInfo> {
  const [owner, name, ...rest] = fullName.split('/');
  if (rest.length || !owner || !name || !isValidLogin(owner) || !isValidRepoPart(name)) {
    throw new ApiError('Use the format owner/repository.');
  }
  const viaBackend = await tryBackend<RepoInfo>(`/api/github/repo/${encodeURIComponent(owner)}/${encodeURIComponent(name)}`);
  if (viaBackend) return viaBackend;
  const r = await github<GhRepo>(`/repos/${encodeURIComponent(owner)}/${encodeURIComponent(name)}`);
  return toRepoInfo(r);
}

/** Saves a design and returns a short id, or null when no backend is available. */
export async function createShortLink(cfg: Config): Promise<string | null> {
  const res = await tryBackend<{ id: string }>('/api/share', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(cfg),
  });
  return res?.id && /^[A-Za-z0-9_-]{4,32}$/.test(res.id) ? res.id : null;
}

export async function loadShortLink(id: string): Promise<Config | null> {
  if (!/^[A-Za-z0-9_-]{4,32}$/.test(id)) return null;
  const res = await tryBackend<{ config: unknown }>(`/api/share/${id}`);
  return res ? sanitizeConfig(res.config) : null;
}

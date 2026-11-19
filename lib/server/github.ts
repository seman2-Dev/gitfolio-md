import 'server-only';
import type { RepoInfo } from '../types';
import { buildBundle, toRepoInfo, type GhRepo, type GhUser, type UserBundle } from '../github-map';
import { isValidLogin, isValidRepoPart } from '../github-input';
import { env } from './env';
import { TtlCache } from './cache';

export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

/**
 * The only outbound destination is the GitHub API host from env. Path segments are built from
 * values that have already been validated as GitHub logins / repo names, then URL-encoded, so a
 * user can never steer a request to another host (SSRF) or another API path.
 */
let blockedUntil = 0;

async function gh<T>(path: string, init?: { graphql?: unknown }): Promise<T> {
  if (Date.now() < blockedUntil) throw new HttpError(503, 'GitHub rate limit reached, try again later');
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'Gitfolio.md',
    'X-GitHub-Api-Version': '2022-11-28',
  };
  if (env.githubToken) headers.Authorization = `Bearer ${env.githubToken}`;

  let res: Response;
  try {
    res = await fetch(`${env.githubApiUrl}${path}`, {
      method: init?.graphql ? 'POST' : 'GET',
      headers: init?.graphql ? { ...headers, 'Content-Type': 'application/json' } : headers,
      body: init?.graphql ? JSON.stringify(init.graphql) : undefined,
      redirect: 'error',
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
    });
  } catch {
    throw new HttpError(502, 'GitHub is unreachable right now');
  }

  if (res.status === 404) throw new HttpError(404, 'Not found on GitHub');
  if (res.status === 403 || res.status === 429) {
    // Stop calling GitHub for a short while instead of burning the remaining quota on doomed requests.
    blockedUntil = Date.now() + 30_000;
    throw new HttpError(503, 'GitHub rate limit reached, try again later');
  }
  if (!res.ok) throw new HttpError(502, `GitHub returned ${res.status}`);

  const len = Number(res.headers.get('content-length') ?? 0);
  if (len > 5_000_000) throw new HttpError(502, 'GitHub response too large');
  return (await res.json()) as T;
}

export type { UserBundle };

/** Remembers "does not exist" answers briefly so typos and scanners cannot drain the GitHub quota. */
const missCache = new TtlCache<true>(60_000, 2000);

async function withMisses<T>(key: string, load: () => Promise<T>): Promise<T> {
  if (missCache.get(key)) throw new HttpError(404, 'Not found on GitHub');
  try {
    return await load();
  } catch (e) {
    if (e instanceof HttpError && e.status === 404) missCache.set(key, true);
    throw e;
  }
}

const userCache = new TtlCache<UserBundle>(10 * 60_000, 300);
const repoCache = new TtlCache<RepoInfo>(10 * 60_000, 600);
const activityCache = new TtlCache<number[][]>(60 * 60_000, 300);

export function getUserBundle(login: string): Promise<UserBundle> {
  if (!isValidLogin(login)) throw new HttpError(400, 'Invalid GitHub username');
  const key = login.toLowerCase();
  return withMisses(`u:${key}`, () => userCache.wrap(key, async () => {
    const [u, repos] = await Promise.all([
      gh<GhUser>(`/users/${encodeURIComponent(login)}`),
      gh<GhRepo[]>(`/users/${encodeURIComponent(login)}/repos?per_page=100&sort=updated`),
    ]);
    return buildBundle(u, repos);
  }));
}

export function getRepo(owner: string, name: string): Promise<RepoInfo> {
  if (!isValidLogin(owner) || !isValidRepoPart(name)) throw new HttpError(400, 'Invalid repository');
  const key = `${owner}/${name}`.toLowerCase();
  return withMisses(`r:${key}`, () =>
    repoCache.wrap(key, async () => toRepoInfo(await gh<GhRepo>(`/repos/${encodeURIComponent(owner)}/${encodeURIComponent(name)}`))),
  );
}

interface CalendarResponse {
  data?: {
    user?: {
      contributionsCollection: {
        contributionCalendar: { weeks: { contributionDays: { contributionCount: number }[] }[] };
      };
    } | null;
  };
}

/**
 * Real contribution data needs the GraphQL API, which requires a token.
 * Returns null when no token is configured so callers can fall back explicitly.
 */
export async function getActivity(login: string): Promise<number[][] | null> {
  if (!env.githubToken) return null;
  if (!isValidLogin(login)) throw new HttpError(400, 'Invalid GitHub username');
  return activityCache.wrap(login.toLowerCase(), async () => {
    const res = await gh<CalendarResponse>('/graphql', {
      graphql: {
        query:
          'query($login:String!){user(login:$login){contributionsCollection{contributionCalendar{weeks{contributionDays{contributionCount}}}}}}',
        variables: { login },
      },
    });
    const weeks = res.data?.user?.contributionsCollection.contributionCalendar.weeks;
    if (!weeks) throw new HttpError(404, 'Not found on GitHub');
    const counts = weeks.map((w) => w.contributionDays.map((d) => d.contributionCount));
    const max = Math.max(1, ...counts.flat());
    return counts.map((col) => {
      const levels = col.map((n) => (n <= 0 ? 0 : Math.min(4, Math.max(1, Math.ceil((4 * n) / max)))));
      while (levels.length < 7) levels.push(0);
      return levels.slice(0, 7);
    });
  });
}

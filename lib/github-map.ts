/** Pure mapping from GitHub REST payloads to Gitfolio.md models. Shared by the browser fallback and the server. */
import type { LanguageShare, RepoInfo, UserData } from './types';

export interface GhUser {
  login: string;
  name: string | null;
  bio: string | null;
  avatar_url: string;
  location: string | null;
  company: string | null;
  blog: string | null;
  email: string | null;
  followers: number;
  following: number;
  public_repos: number;
  created_at: string;
}

export interface GhRepo {
  full_name: string;
  name: string;
  owner: { login: string };
  description: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  open_issues_count: number;
  html_url: string;
  fork?: boolean;
  license?: { spdx_id?: string | null } | null;
  topics?: string[];
  pushed_at?: string;
  archived?: boolean;
}

export interface UserBundle {
  user: UserData;
  repos: RepoInfo[];
}

export function toRepoInfo(r: GhRepo): RepoInfo {
  return {
    fullName: r.full_name,
    name: r.name,
    owner: r.owner.login,
    description: r.description ?? '',
    language: r.language,
    stars: r.stargazers_count,
    forks: r.forks_count,
    issues: r.open_issues_count,
    url: r.html_url,
    license: r.license?.spdx_id && r.license.spdx_id !== 'NOASSERTION' ? r.license.spdx_id : '',
    topics: (r.topics ?? []).slice(0, 6),
    pushedAt: r.pushed_at ?? '',
    archived: !!r.archived,
  };
}

export function languageShares(repos: GhRepo[]): LanguageShare[] {
  const counts = new Map<string, number>();
  for (const r of repos) if (r.language && !r.fork) counts.set(r.language, (counts.get(r.language) ?? 0) + 1);
  const total = [...counts.values()].reduce((a, b) => a + b, 0);
  if (!total) return [];
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([name, n]) => ({ name, percent: Math.round((n / total) * 1000) / 10 }));
}

export function buildBundle(u: GhUser, repos: GhRepo[]): UserBundle {
  const own = repos.filter((r) => !r.fork);
  const user: UserData = {
    login: u.login,
    name: u.name ?? '',
    bio: u.bio ?? '',
    avatar: u.avatar_url,
    location: u.location ?? '',
    company: (u.company ?? '').replace(/^@/, ''),
    blog: u.blog ?? '',
    email: u.email ?? '',
    followers: u.followers,
    following: u.following,
    publicRepos: u.public_repos,
    stars: own.reduce((n, r) => n + r.stargazers_count, 0),
    languages: languageShares(repos),
    createdAt: u.created_at,
  };
  return { user, repos: repos.map(toRepoInfo) };
}

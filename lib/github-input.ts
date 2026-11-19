const USER_RE = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i;
const REPO_RE = /^[\w.-]{1,100}$/;

export type GithubTarget =
  | { kind: 'user'; login: string }
  | { kind: 'repo'; owner: string; repo: string; fullName: string }
  | { kind: 'invalid'; reason: string };

export function isValidLogin(s: string): boolean {
  return USER_RE.test(s);
}

export function isValidRepoPart(s: string): boolean {
  return REPO_RE.test(s) && s !== '.' && s !== '..';
}

/**
 * Accepts: "octocat", "@octocat", "github.com/octocat", "https://github.com/octocat",
 * "octocat/hello-world", "https://github.com/octocat/hello-world(.git)".
 */
export function parseGithubInput(input: string): GithubTarget {
  let s = (input ?? '').trim();
  if (!s) return { kind: 'invalid', reason: 'Enter a GitHub username or URL.' };
  if (s.length > 200) return { kind: 'invalid', reason: 'That input is too long.' };

  s = s.replace(/^@/, '');
  if (/^https?:\/\//i.test(s) || /^(www\.)?github\.com\//i.test(s)) {
    try {
      const u = new URL(/^https?:\/\//i.test(s) ? s : `https://${s}`);
      if (u.hostname !== 'github.com' && u.hostname !== 'www.github.com') {
        return { kind: 'invalid', reason: 'Only github.com URLs are supported.' };
      }
      s = u.pathname.replace(/^\/+|\/+$/g, '');
    } catch {
      return { kind: 'invalid', reason: 'That URL could not be parsed.' };
    }
  }

  const parts = s.split('/').filter(Boolean);
  if (parts.length === 0) return { kind: 'invalid', reason: 'Enter a GitHub username or URL.' };
  const owner = parts[0];
  if (!isValidLogin(owner)) return { kind: 'invalid', reason: 'That is not a valid GitHub username.' };
  if (parts.length === 1) return { kind: 'user', login: owner };

  const repo = parts[1].replace(/\.git$/i, '');
  if (!isValidRepoPart(repo)) return { kind: 'invalid', reason: 'That is not a valid repository name.' };
  return { kind: 'repo', owner, repo, fullName: `${owner}/${repo}` };
}

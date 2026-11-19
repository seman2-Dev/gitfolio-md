import 'server-only';

/**
 * Server-only configuration. Nothing here is ever sent to the browser:
 * the `server-only` import makes the build fail if a client component imports this file.
 */
export const env = {
  /** Optional. Raises the GitHub API limit from 60/h to 5,000/h and enables real contribution data. */
  githubToken: process.env.GITHUB_TOKEN?.trim() || '',
  /** Operator-controlled base URL (used for testing against a mock). Never derived from user input. */
  githubApiUrl: (process.env.GITHUB_API_URL?.trim() || 'https://api.github.com').replace(/\/+$/, ''),
  /** Optional persistent store for share links + visitor counters (Upstash Redis REST). */
  upstashUrl: (process.env.UPSTASH_REDIS_REST_URL?.trim() || '').replace(/\/+$/, ''),
  upstashToken: process.env.UPSTASH_REDIS_REST_TOKEN?.trim() || '',
  /** Directory for the file-backed fallback store. */
  dataDir: process.env.DATA_DIR?.trim() || '',
};

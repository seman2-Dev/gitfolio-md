import type { Config, DataCache } from '@/lib/types';

export interface PanelProps {
  cfg: Config;
  /** Functional update for the whole config. */
  update: (fn: (c: Config) => Config) => void;
  data: DataCache;
  /** Fetch + merge a GitHub user (profile fields, repos, languages). */
  importUser: (input: string) => Promise<string | null>;
  /** Fetch + cache a repository card's data. Returns an error message or null. */
  loadRepo: (fullName: string) => Promise<string | null>;
}

import 'server-only';
import { promises as fs } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { env } from './env';

/**
 * Tiny key-value store used for share links and visitor counters.
 *
 *  - With UPSTASH_REDIS_REST_URL/TOKEN set it uses Redis over HTTPS (durable, works on Vercel).
 *  - Otherwise it uses memory plus a JSON file (durable on a normal server or container with a
 *    persistent DATA_DIR; ephemeral on serverless platforms).
 */
export interface Store {
  get(key: string): Promise<string | null>;
  set(key: string, value: string, ttlSeconds?: number): Promise<void>;
  incr(key: string): Promise<number>;
}

class UpstashStore implements Store {
  private async cmd<T>(command: (string | number)[]): Promise<T> {
    const res = await fetch(env.upstashUrl, {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.upstashToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(command),
      cache: 'no-store',
      redirect: 'error',
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) throw new Error(`store error ${res.status}`);
    return ((await res.json()) as { result: T }).result;
  }
  get(key: string) {
    return this.cmd<string | null>(['GET', key]);
  }
  async set(key: string, value: string, ttl?: number) {
    await this.cmd(ttl ? ['SET', key, value, 'EX', ttl] : ['SET', key, value]);
  }
  incr(key: string) {
    return this.cmd<number>(['INCR', key]);
  }
}

class FileStore implements Store {
  private data = new Map<string, { v: string; exp: number }>();
  private loaded: Promise<void> | null = null;
  private file = path.join(env.dataDir || path.join(os.tmpdir(), 'gitfolio.md'), 'store.json');
  private writing: Promise<void> = Promise.resolve();

  private load(): Promise<void> {
    this.loaded ??= (async () => {
      try {
        const raw = JSON.parse(await fs.readFile(this.file, 'utf8')) as Record<string, { v: string; exp: number }>;
        const now = Date.now();
        for (const [k, e] of Object.entries(raw)) if (!e.exp || e.exp > now) this.data.set(k, e);
      } catch {
        /* first run or unreadable file: start empty */
      }
    })();
    return this.loaded;
  }

  private persist(): void {
    this.writing = this.writing.then(async () => {
      try {
        await fs.mkdir(path.dirname(this.file), { recursive: true });
        const tmp = `${this.file}.tmp`;
        await fs.writeFile(tmp, JSON.stringify(Object.fromEntries(this.data)));
        await fs.rename(tmp, this.file);
      } catch {
        /* read-only filesystem: keep serving from memory */
      }
    });
  }

  async get(key: string) {
    await this.load();
    const e = this.data.get(key);
    if (!e) return null;
    if (e.exp && e.exp < Date.now()) {
      this.data.delete(key);
      return null;
    }
    return e.v;
  }
  async set(key: string, value: string, ttl?: number) {
    await this.load();
    if (this.data.size > 50_000) throw new Error('store full');
    this.data.set(key, { v: value, exp: ttl ? Date.now() + ttl * 1000 : 0 });
    this.persist();
  }
  async incr(key: string) {
    await this.load();
    const n = Number(this.data.get(key)?.v ?? 0) + 1;
    this.data.set(key, { v: String(n), exp: 0 });
    this.persist();
    return n;
  }
}

let instance: Store | null = null;
export function getStore(): Store {
  instance ??= env.upstashUrl && env.upstashToken ? new UpstashStore() : new FileStore();
  return instance;
}

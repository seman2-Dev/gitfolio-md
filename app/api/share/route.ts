import { createHash } from 'node:crypto';
import { z } from 'zod';
import { sanitizeConfig } from '@/lib/config';
import { jsonResponse, jsonRoute, CACHE_NONE } from '@/lib/server/http';
import { HttpError } from '@/lib/server/github';
import { getStore } from '@/lib/server/store';

export const dynamic = 'force-dynamic';

const MAX_BYTES = 60_000;
const ONE_YEAR = 60 * 60 * 24 * 365;
const bodySchema = z.record(z.string(), z.unknown());

/** JSON.stringify with sorted keys so equal objects always serialise identically. */
function canonical(v: unknown): string {
  if (Array.isArray(v)) return `[${v.map(canonical).join(',')}]`;
  if (v && typeof v === 'object') {
    const o = v as Record<string, unknown>;
    return `{${Object.keys(o).sort().map((k) => `${JSON.stringify(k)}:${canonical(o[k])}`).join(',')}}`;
  }
  return JSON.stringify(v) ?? 'null';
}

/** Reads the body but aborts as soon as it exceeds `max` bytes, even for chunked uploads with no Content-Length. */
async function readBounded(req: Request, max: number): Promise<string> {
  if (!req.body) return '';
  const reader = req.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > max) {
      await reader.cancel().catch(() => undefined);
      throw new HttpError(413, 'Design is too large');
    }
    chunks.push(value);
  }
  return new TextDecoder().decode(Buffer.concat(chunks));
}

export const POST = jsonRoute('share', async (req) => {
  if (!req.headers.get('content-type')?.toLowerCase().startsWith('application/json')) {
    throw new HttpError(415, 'Send JSON with Content-Type: application/json');
  }
  if (Number(req.headers.get('content-length') ?? 0) > MAX_BYTES) throw new HttpError(413, 'Design is too large');
  const text = await readBounded(req, MAX_BYTES);

  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new HttpError(400, 'Body is not valid JSON');
  }
  if (!bodySchema.safeParse(raw).success) throw new HttpError(400, 'Body must be a JSON object');

  // Store only what survives sanitising: unknown keys, bad colours, unsafe URLs etc. never reach disk.
  const clean = JSON.stringify(sanitizeConfig(raw));
  // Content-addressed id over a canonical form of the input (sanitising may add random ids, so hash the input,
  // not the output): saving the same design twice yields the same link.
  const id = createHash('sha256').update(canonical(raw)).digest('base64url').slice(0, 10);
  try {
    await getStore().set(`share:${id}`, clean, ONE_YEAR);
  } catch {
    throw new HttpError(503, 'Could not save the design right now');
  }
  return jsonResponse({ id }, { status: 201, cache: CACHE_NONE });
});

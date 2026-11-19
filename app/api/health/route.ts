import { jsonResponse } from '@/lib/server/http';
import { env } from '@/lib/server/env';

export const dynamic = 'force-dynamic';

export function GET() {
  return jsonResponse(
    {
      status: 'ok',
      githubToken: Boolean(env.githubToken),
      persistentStore: Boolean(env.upstashUrl && env.upstashToken),
    },
    { cache: 'no-store' },
  );
}

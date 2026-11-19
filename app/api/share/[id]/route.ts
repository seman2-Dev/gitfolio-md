import { jsonResponse, jsonRoute } from '@/lib/server/http';
import { HttpError } from '@/lib/server/github';
import { getStore } from '@/lib/server/store';
import { shareIdSchema } from '@/lib/server/validate';

export const dynamic = 'force-dynamic';

export async function GET(req: Request, ctx: { params: { id: string } }) {
  return jsonRoute('share', async () => {
    const id = shareIdSchema.safeParse(ctx.params.id);
    if (!id.success) throw new HttpError(400, 'Invalid link');
    let stored: string | null;
    try {
      stored = await getStore().get(`share:${id.data}`);
    } catch {
      throw new HttpError(503, 'Could not load the design right now');
    }
    if (!stored) throw new HttpError(404, 'Link not found');
    return jsonResponse({ config: JSON.parse(stored) }, { cache: 'public, max-age=300, s-maxage=3600' });
  })(req);
}

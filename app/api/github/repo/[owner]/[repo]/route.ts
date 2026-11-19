import { jsonResponse, jsonRoute } from '@/lib/server/http';
import { getRepo, HttpError } from '@/lib/server/github';
import { repoSchema } from '@/lib/server/validate';

export const dynamic = 'force-dynamic';

export async function GET(req: Request, ctx: { params: { owner: string; repo: string } }) {
  return jsonRoute('github', async () => {
    const parsed = repoSchema.safeParse(`${ctx.params.owner}/${ctx.params.repo}`);
    if (!parsed.success) throw new HttpError(400, 'Invalid repository');
    return jsonResponse(await getRepo(parsed.data.owner, parsed.data.name));
  })(req);
}

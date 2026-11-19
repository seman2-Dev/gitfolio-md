import { jsonResponse, jsonRoute } from '@/lib/server/http';
import { getUserBundle, HttpError } from '@/lib/server/github';
import { loginSchema } from '@/lib/server/validate';

export const dynamic = 'force-dynamic';

export async function GET(req: Request, ctx: { params: { login: string } }) {
  return jsonRoute('github', async () => {
    const parsed = loginSchema.safeParse(ctx.params.login);
    if (!parsed.success) throw new HttpError(400, 'Invalid GitHub username');
    return jsonResponse(await getUserBundle(parsed.data));
  })(req);
}

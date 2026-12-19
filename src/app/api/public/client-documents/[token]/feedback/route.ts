import { NextRequest } from 'next/server';
import { proxyApiRequest } from '@/lib/api/apiProxy';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

type RouteContext = { params: Promise<{ token: string }> };

/**
 * POST /api/public/client-documents/[token]/feedback
 * Public endpoint (no login required).
 */
export async function POST(req: NextRequest, context: RouteContext) {
  const { token } = await context.params;
  return proxyApiRequest(req, {
    targetPath: `/api/public/client-documents/${encodeURIComponent(token)}/feedback`,
  });
}

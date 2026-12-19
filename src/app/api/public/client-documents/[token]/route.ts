import { NextRequest } from 'next/server';
import { proxyApiRequest } from '@/lib/api/apiProxy';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

type RouteContext = { params: Promise<{ token: string }> };

/**
 * GET /api/public/client-documents/[token]
 * Public endpoint (no login required).
 */
export async function GET(req: NextRequest, context: RouteContext) {
  const { token } = await context.params;
  return proxyApiRequest(req, {
    targetPath: `/api/public/client-documents/${encodeURIComponent(token)}`,
  });
}

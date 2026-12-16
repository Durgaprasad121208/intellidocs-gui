import { NextRequest } from 'next/server';
import { proxyApiRequest } from '@/lib/api/apiProxy';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

type RouteContext = { params: Promise<{ documentId: string }> };

/**
 * GET /api/document-versions/document/[documentId]
 */
export async function GET(req: NextRequest, context: RouteContext) {
  const { documentId } = await context.params;
  return proxyApiRequest(req, {
    targetPath: `/api/document-versions/document/${documentId}`,
  });
}

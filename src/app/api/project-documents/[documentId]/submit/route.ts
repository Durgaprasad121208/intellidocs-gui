import { NextRequest } from 'next/server';
import { proxyApiRequest } from '@/lib/api/apiProxy';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

type RouteContext = { params: Promise<{ documentId: string }> };

/**
 * POST /api/project-documents/[documentId]/submit
 */
export async function POST(req: NextRequest, context: RouteContext) {
  const { documentId } = await context.params;
  return proxyApiRequest(req, {
    targetPath: `/api/project-documents/${documentId}/submit`,
  });
}

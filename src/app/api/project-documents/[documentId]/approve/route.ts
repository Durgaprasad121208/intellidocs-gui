import { NextRequest } from 'next/server';
import { proxyApiRequest } from '@/lib/api/apiProxy';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

type RouteContext = { params: Promise<{ documentId: string }> };

/**
 * PUT /api/project-documents/[documentId]/approve
 */
export async function PUT(req: NextRequest, context: RouteContext) {
  const { documentId } = await context.params;
  return proxyApiRequest(req, {
    targetPath: `/api/project-documents/${documentId}/approve`,
  });
}

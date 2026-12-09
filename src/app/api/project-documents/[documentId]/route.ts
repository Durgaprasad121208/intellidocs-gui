import { NextRequest } from 'next/server';
import { proxyApiRequest } from '@/lib/api/apiProxy';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

type RouteContext = { params: Promise<{ documentId: string }> };

/**
 * GET /api/project-documents/[documentId]
 */
export async function GET(req: NextRequest, context: RouteContext) {
  const { documentId } = await context.params;
  return proxyApiRequest(req, {
    targetPath: `/api/project-documents/${documentId}`,
  });
}

/**
 * PUT /api/project-documents/[documentId]
 */
export async function PUT(req: NextRequest, context: RouteContext) {
  const { documentId } = await context.params;
  return proxyApiRequest(req, {
    targetPath: `/api/project-documents/${documentId}`,
  });
}

/**
 * DELETE /api/project-documents/[documentId]
 */
export async function DELETE(req: NextRequest, context: RouteContext) {
  const { documentId } = await context.params;
  return proxyApiRequest(req, {
    targetPath: `/api/project-documents/${documentId}`,
  });
}

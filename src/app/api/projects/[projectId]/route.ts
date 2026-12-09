import { NextRequest } from 'next/server';
import { proxyApiRequest } from '@/lib/api/apiProxy';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

type RouteContext = { params: Promise<{ projectId: string }> };

/**
 * GET /api/projects/[projectId]
 */
export async function GET(req: NextRequest, context: RouteContext) {
  const { projectId } = await context.params;
  return proxyApiRequest(req, {
    targetPath: `/api/projects/${projectId}`,
  });
}

/**
 * PUT /api/projects/[projectId]
 */
export async function PUT(req: NextRequest, context: RouteContext) {
  const { projectId } = await context.params;
  return proxyApiRequest(req, {
    targetPath: `/api/projects/${projectId}`,
  });
}

/**
 * DELETE /api/projects/[projectId]
 */
export async function DELETE(req: NextRequest, context: RouteContext) {
  const { projectId } = await context.params;
  return proxyApiRequest(req, {
    targetPath: `/api/projects/${projectId}`,
  });
}

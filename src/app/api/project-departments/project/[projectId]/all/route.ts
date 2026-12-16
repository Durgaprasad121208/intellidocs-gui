import { NextRequest } from 'next/server';
import { proxyApiRequest } from '@/lib/api/apiProxy';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

type RouteContext = { params: Promise<{ projectId: string }> };

/**
 * GET /api/project-departments/project/[projectId]/all
 */
export async function GET(req: NextRequest, context: RouteContext) {
  const { projectId } = await context.params;
  return proxyApiRequest(req, {
    targetPath: `/api/project-departments/project/${projectId}/all`,
  });
}

import { NextRequest } from 'next/server';
import { proxyApiRequest } from '@/lib/api/apiProxy';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

type RouteContext = { params: Promise<{ departmentId: string }> };

/**
 * GET /api/project-documents/department/[departmentId]
 */
export async function GET(req: NextRequest, context: RouteContext) {
  const { departmentId } = await context.params;
  return proxyApiRequest(req, {
    targetPath: `/api/project-documents/department/${departmentId}`,
  });
}

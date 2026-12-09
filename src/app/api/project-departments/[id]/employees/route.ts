import { NextRequest } from 'next/server';
import { proxyApiRequest } from '@/lib/api/apiProxy';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

type RouteContext = { params: Promise<{ id: string }> };

/**
 * POST /api/project-departments/[id]/employees
 */
export async function POST(req: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  return proxyApiRequest(req, {
    targetPath: `/api/project-departments/${id}/employees`,
  });
}

/**
 * DELETE /api/project-departments/[id]/employees
 */
export async function DELETE(req: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  return proxyApiRequest(req, {
    targetPath: `/api/project-departments/${id}/employees`,
  });
}

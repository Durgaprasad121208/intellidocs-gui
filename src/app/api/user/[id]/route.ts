import { NextRequest } from 'next/server';
import { proxyApiRequest } from '@/lib/api/apiProxy';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

type RouteContext = { params: Promise<{ id: string }> };

/**
 * GET /api/user/[id]
 */
export async function GET(req: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  return proxyApiRequest(req, {
    targetPath: `/api/user/${id}`,
  });
}

/**
 * PUT /api/user/[id]
 */
export async function PUT(req: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  return proxyApiRequest(req, {
    targetPath: `/api/user/${id}`,
  });
}

/**
 * DELETE /api/user/[id]
 */
export async function DELETE(req: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  return proxyApiRequest(req, {
    targetPath: `/api/user/${id}`,
  });
}

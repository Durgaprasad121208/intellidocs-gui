import { NextRequest } from 'next/server';
import { proxyApiRequest } from '@/lib/api/apiProxy';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

type RouteContext = { params: Promise<{ id: string }> };

/**
 * PUT /api/roles/[id]/permissions
 */
export async function PUT(req: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  return proxyApiRequest(req, {
    targetPath: `/api/roles/${id}/permissions`,
  });
}


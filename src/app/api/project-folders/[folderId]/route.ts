import { NextRequest } from 'next/server';
import { proxyApiRequest } from '@/lib/api/apiProxy';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

type RouteContext = { params: Promise<{ folderId: string }> };

/**
 * DELETE /api/project-folders/[folderId]
 */
export async function DELETE(req: NextRequest, context: RouteContext) {
  const { folderId } = await context.params;
  return proxyApiRequest(req, {
    targetPath: `/api/project-folders/${folderId}`,
  });
}

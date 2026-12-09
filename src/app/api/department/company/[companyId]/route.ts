import { NextRequest } from 'next/server';
import { proxyApiRequest } from '@/lib/api/apiProxy';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

type RouteContext = { params: Promise<{ companyId: string }> };

/**
 * GET /api/department/company/[companyId]
 */
export async function GET(req: NextRequest, context: RouteContext) {
  const { companyId } = await context.params;
  return proxyApiRequest(req, {
    targetPath: `/api/department/company/${companyId}`,
  });
}

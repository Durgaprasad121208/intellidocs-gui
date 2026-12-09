import { NextRequest } from 'next/server';
import { proxyApiRequest } from '@/lib/api/apiProxy';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

/**
 * POST /api/project-departments
 */
export async function POST(req: NextRequest) {
  return proxyApiRequest(req, {
    targetPath: '/api/project-departments',
  });
}

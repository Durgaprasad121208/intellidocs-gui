import { NextRequest } from 'next/server';
import { proxyApiRequest } from '@/lib/api/apiProxy';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

/**
 * PUT /api/auth/forget-password
 */
export async function PUT(req: NextRequest) {
  return proxyApiRequest(req, {
    targetPath: '/api/auth/forget-password',
  });
}

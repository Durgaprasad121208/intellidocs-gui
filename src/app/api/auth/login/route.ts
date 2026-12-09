import { NextRequest } from 'next/server';
import { proxyApiRequest } from '@/lib/api/apiProxy';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

/**
 * POST /api/auth/login
 */
export async function POST(req: NextRequest) {
  return proxyApiRequest(req, {
    targetPath: '/api/auth/login',
  });
}

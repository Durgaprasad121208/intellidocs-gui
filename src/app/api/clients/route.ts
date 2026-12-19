import { NextRequest } from 'next/server';
import { proxyApiRequest } from '@/lib/api/apiProxy';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

/**
 * GET /api/clients
 */
export async function GET(req: NextRequest) {
  return proxyApiRequest(req, { targetPath: '/api/clients' });
}

/**
 * POST /api/clients
 */
export async function POST(req: NextRequest) {
  return proxyApiRequest(req, { targetPath: '/api/clients' });
}

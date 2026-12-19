import { NextRequest } from 'next/server';
import { proxyApiRequest } from '@/lib/api/apiProxy';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

/**
 * POST /api/client-shares/send-folder
 */
export async function POST(req: NextRequest) {
  return proxyApiRequest(req, { targetPath: '/api/client-shares/send-folder' });
}

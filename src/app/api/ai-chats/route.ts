import { NextRequest } from 'next/server';
import { proxyApiRequest } from '@/lib/api/apiProxy';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

/**
 * GET /api/ai-chats
 */
export async function GET(req: NextRequest) {
  return proxyApiRequest(req, {
    targetPath: '/api/ai-chats',
  });
}

/**
 * POST /api/ai-chats
 */
export async function POST(req: NextRequest) {
  return proxyApiRequest(req, {
    targetPath: '/api/ai-chats',
  });
}

/**
 * DELETE /api/ai-chats
 */
export async function DELETE(req: NextRequest) {
  return proxyApiRequest(req, {
    targetPath: '/api/ai-chats',
  });
}

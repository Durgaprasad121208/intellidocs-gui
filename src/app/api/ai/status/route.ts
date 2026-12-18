import { NextRequest, NextResponse } from 'next/server';
import { ALL_AI_MODEL_OPTIONS, getAiServerConfig } from '@/lib/ai/openai';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

/**
 * GET /api/ai/status
 * Reports configured server-side AI providers without exposing API keys.
 */
export async function GET(req: NextRequest) {
  const headerGeminiKey = req.headers.get('x-gemini-api-key') || undefined;
  const config = getAiServerConfig(headerGeminiKey);

  return NextResponse.json({
    data: {
      hasGeminiKey: Boolean(config.geminiKey),
      hasOpenAiKey: Boolean(config.openAiKey),
      defaultGeminiModel: config.geminiModel,
      defaultOpenAiModel: config.openAiModel,
      recommendedModel: config.geminiKey
        ? config.geminiModel
        : config.openAiKey
          ? config.openAiModel
          : config.geminiModel,
      models: ALL_AI_MODEL_OPTIONS,
    },
    message: 'AI status retrieved',
  });
}

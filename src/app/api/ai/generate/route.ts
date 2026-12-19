import { NextRequest, NextResponse } from 'next/server';
import {
  callGeminiContent,
  callOpenAiChat,
  extractAxiosErrorMessage,
  getAiServerConfig,
  normalizeGeminiModel,
} from '@/lib/ai/openai';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

interface GenerateBody {
  title?: string;
  project?: string;
  template?: string;
  prompt?: string;
  currentDraft?: string;
  clientRemarks?: string;
  mode?: 'generate' | 'refine';
  model?: string;
}

/**
 * POST /api/ai/generate
 * Server-side AI document draft & refinement using Gemini (v1beta) or OpenAI.
 */
export async function POST(req: NextRequest) {
  let body: GenerateBody = {};
  try {
    body = (await req.json()) as GenerateBody;
  } catch {
    return NextResponse.json(
      { message: 'Invalid JSON request body.' },
      { status: 400 }
    );
  }

  const prompt = body.prompt?.trim();
  if (!prompt) {
    return NextResponse.json(
      { message: 'Instructions prompt is required.' },
      { status: 400 }
    );
  }

  const isRefine = body.mode === 'refine' && Boolean(body.currentDraft?.trim());
  const customTitle =
    body.title?.trim() && body.title.trim() !== 'Untitled Document'
      ? body.title.trim()
      : undefined;
  const projectContext = body.project?.trim()
    ? `Project context: "${body.project.trim()}". `
    : '';
  const titleContext = customTitle ? `Document title: "${customTitle}". ` : '';
  const remarksContext = body.clientRemarks?.trim()
    ? `\n\nClient Remarks / Feedback to Address:\n"""\n${body.clientRemarks.trim()}\n"""\nPrioritize resolving every point raised in the client remarks accurately.`
    : '';

  const systemPrompt = isRefine
    ? `You are a senior technical documentation assistant.
Update and refine the existing ${body.template || 'document'} (${titleContext}${projectContext}) strictly according to the user's instruction${body.clientRemarks?.trim() ? ' and the provided client remarks' : ''}.
Return the complete updated document in clean Markdown with headings (#, ##), numbered sections, and bullet points.`
    : `You are a senior technical documentation assistant.
Write a comprehensive, well-structured document that directly and specifically addresses the user's prompt. Keep the user's requested topic as the central subject of the entire document—do not substitute generic boilerplate or platform overviews.
Use the "${body.template || 'Technical Specification'}" format as a structural guide where helpful. ${titleContext}${projectContext}
Return clean Markdown with a clear title (#), headings (##), numbered sections, and concrete, topic-specific details.`;

  const userMessage = isRefine
    ? `Instruction:\n${prompt}${remarksContext}\n\nCurrent Document:\n${body.currentDraft}`
    : `${prompt}${remarksContext}`;

  const headerGeminiKey = req.headers.get('x-gemini-api-key') || undefined;
  const {
    geminiKey,
    geminiModel: defaultGeminiModel,
    openAiKey,
    openAiProjectId,
    openAiModel: defaultOpenAiModel,
  } = getAiServerConfig(headerGeminiKey);

  const requestedModel = body.model?.trim() || '';
  const requestedGemini = requestedModel.startsWith('gemini');

  const tryGeminiFirst = requestedModel
    ? requestedGemini
    : Boolean(geminiKey);

  let primaryError: string | null = null;
  let primaryStatus = 500;

  if (tryGeminiFirst) {
    if (geminiKey) {
      try {
        const result = await callGeminiContent({
          apiKey: geminiKey,
          model: requestedModel ? normalizeGeminiModel(requestedModel) : defaultGeminiModel,
          systemPrompt,
          parts: [{ text: userMessage }],
        });
        return NextResponse.json({
          data: { draft: result.text, model: result.model, provider: 'gemini' },
          message: 'AI draft generated successfully',
        });
      } catch (err) {
        primaryError = extractAxiosErrorMessage(err, 'Gemini request failed');
        primaryStatus =
          (err as { response?: { status?: number } })?.response?.status || 500;
      }
    } else if (requestedGemini && !openAiKey) {
      return NextResponse.json(
        {
          message:
            'GEMINI_API_KEY is not configured. Add GEMINI_API_KEY in .env.local or paste your Gemini key in AI Settings.',
        },
        { status: 400 }
      );
    }
  }

  if (openAiKey && (!requestedGemini || !geminiKey || primaryError)) {
    try {
      const openAiModel =
        requestedModel && !requestedGemini ? requestedModel : defaultOpenAiModel;
      const result = await callOpenAiChat({
        apiKey: openAiKey,
        projectId: openAiProjectId,
        model: openAiModel,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userMessage },
        ],
      });
      return NextResponse.json({
        data: {
          draft: result.text,
          model: result.model,
          provider: 'openai',
          fallbackFrom: primaryError ? 'gemini' : undefined,
        },
        message: 'AI draft generated successfully',
      });
    } catch (err) {
      const openAiErr = extractAxiosErrorMessage(err, 'OpenAI request failed');
      const status =
        (err as { response?: { status?: number } })?.response?.status ||
        primaryStatus ||
        500;
      const missingGeminiHint =
        requestedGemini && !geminiKey
          ? 'Gemini API key is not configured and OpenAI fallback failed'
          : null;
      return NextResponse.json(
        {
          message: primaryError
            ? `Gemini failed (${primaryError}); OpenAI fallback failed (${openAiErr}).`
            : missingGeminiHint
              ? `${missingGeminiHint}: ${openAiErr} Click "Gemini Key" to paste a Google AI Studio key.`
              : openAiErr,
        },
        { status }
      );
    }
  }

  if (primaryError) {
    return NextResponse.json({ message: primaryError }, { status: primaryStatus });
  }

  if (requestedGemini && !geminiKey) {
    return NextResponse.json(
      {
        message:
          'GEMINI_API_KEY is not configured. Add GEMINI_API_KEY in .env.local or connect a key in the UI.',
      },
      { status: 400 }
    );
  }

  return NextResponse.json(
    {
      message:
        'No AI API key configured. Set GEMINI_API_KEY or OPENAI_API_KEY in .env.local.',
    },
    { status: 400 }
  );
}

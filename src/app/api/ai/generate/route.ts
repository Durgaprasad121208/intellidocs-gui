import { NextRequest, NextResponse } from 'next/server';
import axios from 'axios';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

interface GenerateBody {
  title?: string;
  project?: string;
  template?: string;
  prompt?: string;
  currentDraft?: string;
  mode?: 'generate' | 'refine';
  model?: string;
}

/**
 * POST /api/ai/generate
 * Server-side AI document draft & refinement using GEMINI_API_KEY or OPENAI_API_KEY.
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

  const systemPrompt = isRefine
    ? `You are a senior technical documentation assistant for IntelliDocs.
Update and refine the existing ${body.template || 'document'} (${titleContext}${projectContext})strictly according to the user's instruction.
Return the complete updated document in clean Markdown with headings (#, ##), numbered sections, and bullet points.`
    : `You are a senior technical documentation assistant for IntelliDocs.
Write a comprehensive, well-structured document that directly and specifically addresses the user's prompt. Keep the user's requested topic as the central subject of the entire document—do not substitute generic boilerplate.
Use the "${body.template || 'Technical Specification'}" format as a structural guide where helpful. ${titleContext}${projectContext}
Return clean Markdown with a clear title (#), headings (##), numbered sections, and concrete, topic-specific details.`;

  const userMessage = isRefine
    ? `Instruction:\n${prompt}\n\nCurrent Document:\n${body.currentDraft}`
    : prompt;

  const geminiKey =
    process.env.GEMINI_API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY;
  const openAiKey =
    process.env.OPENAI_API_KEY || process.env.NEXT_PUBLIC_OPENAI_API_KEY;

  const requestedModel = body.model?.trim() || '';
  const useGemini = requestedModel
    ? requestedModel.startsWith('gemini')
    : Boolean(geminiKey);
  const useOpenAi = requestedModel
    ? !requestedModel.startsWith('gemini')
    : !geminiKey && Boolean(openAiKey);

  try {
    if (useGemini) {
      if (!geminiKey) {
        return NextResponse.json(
          { message: 'GEMINI_API_KEY is not configured on the server.' },
          { status: 400 }
        );
      }
      const geminiModel = requestedModel || 'gemini-3.8-flash';
      const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(geminiModel)}:generateContent?key=${encodeURIComponent(geminiKey)}`;
      const res = await axios.post(
        geminiUrl,
        {
          contents: [
            {
              parts: [{ text: `${systemPrompt}\n\n${userMessage}` }],
            },
          ],
        },
        { timeout: 120000 }
      );
      const draft =
        res.data?.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
      return NextResponse.json({
        data: { draft, model: geminiModel },
        message: 'AI draft generated successfully',
      });
    }

    if (useOpenAi) {
      if (!openAiKey) {
        return NextResponse.json(
          { message: 'OPENAI_API_KEY is not configured on the server.' },
          { status: 400 }
        );
      }
      const openAiModel =
        requestedModel || process.env.OPENAI_MODEL || 'gpt-4o-mini';
      const res = await axios.post(
        'https://api.openai.com/v1/chat/completions',
        {
          model: openAiModel,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userMessage },
          ],
        },
        {
          headers: {
            Authorization: `Bearer ${openAiKey}`,
            'Content-Type': 'application/json',
          },
          timeout: 60000,
        }
      );
      const draft = res.data?.choices?.[0]?.message?.content ?? '';
      return NextResponse.json({
        data: { draft, model: openAiModel },
        message: 'AI draft generated successfully',
      });
    }

    return NextResponse.json(
      {
        message:
          'No AI API key configured. Set GEMINI_API_KEY or OPENAI_API_KEY in .env.local.',
      },
      { status: 400 }
    );
  } catch (error: unknown) {
    const err = error as {
      response?: { status?: number; data?: { error?: { message?: string } } };
      message?: string;
    };
    const msg =
      err?.response?.data?.error?.message ||
      err?.message ||
      'Failed to generate AI draft';
    return NextResponse.json(
      { message: msg },
      { status: err?.response?.status || 500 }
    );
  }
}

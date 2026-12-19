import axios from 'axios';
import zlib from 'zlib';

export interface AiServerConfig {
  geminiKey?: string;
  geminiModel: string;
  openAiKey?: string;
  openAiProjectId?: string;
  openAiModel: string;
}

export type GeminiPart =
  | { text: string }
  | { inlineData: { mimeType: string; data: string } };

export const LATEST_GEMINI_MODELS = [
  { label: 'Gemini 3 Flash (Latest)', value: 'gemini-3-flash-preview' },
  { label: 'Gemini 3.1 Pro (High-End)', value: 'gemini-3.1-pro-preview' },
  { label: 'Gemini 4 Helium (High-End)', value: 'gemini-4-helium' },
  { label: 'Gemini 3.1 Flash Lite', value: 'gemini-3.1-flash-lite-preview' },
] as const;

export const LATEST_OPENAI_MODELS = [
  { label: 'GPT-4o Mini', value: 'gpt-4o-mini' },
  { label: 'GPT-4o', value: 'gpt-4o' },
] as const;

export const ALL_AI_MODEL_OPTIONS = [
  ...LATEST_GEMINI_MODELS,
  ...LATEST_OPENAI_MODELS,
];

const DEFAULT_GEMINI_MODEL = 'gemini-3-flash-preview';
const GEMINI_FALLBACK_MODELS = [
  'gemini-3-flash-preview',
  'gemini-3.1-flash-lite-preview',
] as const;

/**
 * Normalizes model IDs so legacy or deprecated Gemini model aliases resolve to a supported v1beta model.
 */
export function normalizeGeminiModel(model?: string): string {
  const trimmed = (model || '').trim();
  if (!trimmed || !trimmed.startsWith('gemini')) {
    return DEFAULT_GEMINI_MODEL;
  }
  if (trimmed === 'gemini-2.5-pro') {
    return 'gemini-3.1-pro-preview';
  }
  if (
    trimmed === 'gemini-2.5-flash' ||
    trimmed === 'gemini-2.0-flash' ||
    trimmed === 'gemini-3.8-flash'
  ) {
    return DEFAULT_GEMINI_MODEL;
  }
  return trimmed;
}

/**
 * Reads server-side AI provider configuration from environment variables and optional request override.
 */
export function getAiServerConfig(overrideGeminiKey?: string): AiServerConfig {
  const geminiKey =
    (
      overrideGeminiKey ||
      process.env.GEMINI_API_KEY ||
      process.env.NEXT_PUBLIC_GEMINI_API_KEY ||
      ''
    ).trim() || undefined;

  const geminiModel = normalizeGeminiModel(process.env.GEMINI_MODEL);

  const openAiKey =
    (
      process.env.OPENAI_API_KEY ||
      process.env.NEXT_PUBLIC_OPENAI_API_KEY ||
      ''
    ).trim() || undefined;

  const openAiProjectId =
    (process.env.OPENAI_PROJECT_ID || '').trim() || undefined;

  const openAiModel =
    (process.env.OPENAI_MODEL || '').trim() || 'gpt-4o-mini';

  return {
    geminiKey,
    geminiModel,
    openAiKey,
    openAiProjectId,
    openAiModel,
  };
}

/**
 * Builds standard HTTP headers for OpenAI API requests.
 */
export function buildOpenAiHeaders(
  apiKey: string,
  projectId?: string
): Record<string, string> {
  const headers: Record<string, string> = {
    Authorization: `Bearer ${apiKey}`,
    'Content-Type': 'application/json',
  };
  if (projectId) {
    headers['OpenAI-Project'] = projectId;
  }
  return headers;
}

export function extractAxiosErrorMessage(error: unknown, fallback: string): string {
  const err = error as {
    response?: {
      status?: number;
      data?: { error?: { message?: string }; message?: string };
    };
    message?: string;
  };
  return (
    err?.response?.data?.error?.message ||
    err?.response?.data?.message ||
    err?.message ||
    fallback
  );
}

/**
 * Calls Google Gemini v1beta generateContent endpoint with automatic fallback on 404/429/503/timeout.
 */
export async function callGeminiContent(options: {
  apiKey: string;
  model?: string;
  systemPrompt?: string;
  parts: GeminiPart[];
  temperature?: number;
  responseMimeType?: string;
}): Promise<{ text: string; model: string }> {
  const primaryModel = normalizeGeminiModel(options.model);
  const candidateModels = [
    primaryModel,
    ...GEMINI_FALLBACK_MODELS.filter((m) => m !== primaryModel),
  ];

  let lastError: unknown;

  for (let i = 0; i < candidateModels.length; i++) {
    const model = candidateModels[i];
    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(options.apiKey)}`;

    const generationConfig: Record<string, unknown> = {
      temperature: options.temperature ?? 0.3,
      ...(options.responseMimeType ? { responseMimeType: options.responseMimeType } : {}),
    };
    if (model.startsWith('gemini-2.5-flash')) {
      generationConfig.thinkingConfig = { thinkingBudget: 0 };
    }

    const payload: Record<string, unknown> = {
      contents: [
        {
          role: 'user',
          parts: options.parts,
        },
      ],
      generationConfig,
    };

    if (options.systemPrompt) {
      payload.systemInstruction = {
        parts: [{ text: options.systemPrompt }],
      };
    }

    try {
      const res = await axios.post(geminiUrl, payload, { timeout: 45000 });
      const parts = res.data?.candidates?.[0]?.content?.parts;
      const text = Array.isArray(parts)
        ? parts
            .map((p: { text?: string }) => p?.text || '')
            .join('')
            .trim()
        : '';
      return { text, model };
    } catch (err) {
      lastError = err;
      const status = (err as { response?: { status?: number } })?.response?.status;
      const code = (err as { code?: string })?.code;
      const isRetryable =
        status === 404 ||
        status === 429 ||
        status === 503 ||
        code === 'ECONNABORTED' ||
        code === 'ETIMEDOUT';

      if (!isRetryable || i === candidateModels.length - 1) {
        throw err;
      }
    }
  }

  throw lastError;
}

/**
 * Calls OpenAI Chat Completions API for text or multimodal messages.
 */
export async function callOpenAiChat(options: {
  apiKey: string;
  projectId?: string;
  model?: string;
  messages: Array<{ role: 'system' | 'user' | 'assistant'; content: unknown }>;
  temperature?: number;
}): Promise<{ text: string; model: string }> {
  const model = (options.model || '').trim() || 'gpt-4o-mini';
  const res = await axios.post(
    'https://api.openai.com/v1/chat/completions',
    {
      model,
      messages: options.messages,
      temperature: options.temperature ?? 0.3,
    },
    {
      headers: buildOpenAiHeaders(options.apiKey, options.projectId),
      timeout: 25000,
    }
  );
  const text = (res.data?.choices?.[0]?.message?.content || '').trim();
  return { text, model };
}

/**
 * Extracts word/document.xml from a DOCX zip buffer.
 */
export function extractDocxXmlFromZip(buffer: Buffer): string | null {
  let offset = 0;
  while (offset + 30 < buffer.length) {
    if (buffer.readUInt32LE(offset) !== 0x04034b50) {
      break;
    }
    const compressionMethod = buffer.readUInt16LE(offset + 8);
    const compressedSize = buffer.readUInt32LE(offset + 18);
    const fileNameLength = buffer.readUInt16LE(offset + 26);
    const extraFieldLength = buffer.readUInt16LE(offset + 28);
    const nameStart = offset + 30;
    const nameEnd = nameStart + fileNameLength;
    const entryName = buffer.toString('utf8', nameStart, nameEnd);
    const dataStart = nameEnd + extraFieldLength;
    const dataEnd = dataStart + compressedSize;

    if (entryName === 'word/document.xml') {
      const slice = buffer.subarray(dataStart, dataEnd);
      if (compressionMethod === 0) {
        return slice.toString('utf8');
      }
      if (compressionMethod === 8) {
        return zlib.inflateRawSync(slice).toString('utf8');
      }
      return null;
    }

    if (compressedSize === 0 && compressionMethod === 8) {
      const nextSig = buffer.indexOf(
        Buffer.from([0x50, 0x4b, 0x03, 0x04]),
        dataStart
      );
      if (nextSig === -1) break;
      offset = nextSig;
    } else {
      offset = dataEnd;
    }
  }
  return null;
}

/**
 * Converts DOCX word/document.xml to readable Markdown.
 */
export function xmlToMarkdown(xml: string): string {
  const paragraphs = xml.split(/<w:p(?:\s[^>]*)?>/);
  const lines: string[] = [];

  for (const para of paragraphs) {
    if (!para.includes('<w:t')) continue;
    const isHeading1 = /w:pStyle\s+w:val="Heading1"/i.test(para);
    const isHeading2 = /w:pStyle\s+w:val="Heading2"/i.test(para);
    const isHeading3 = /w:pStyle\s+w:val="Heading3"/i.test(para);
    const isList = /<w:numPr>/.test(para) || /ListParagraph/i.test(para);

    const runs = para.split(/<w:r(?:\s[^>]*)?>/);
    let paraText = '';
    for (const run of runs) {
      const textMatches = Array.from(
        run.matchAll(/<w:t(?:\s[^>]*)?>([\s\S]*?)<\/w:t>/g)
      );
      if (textMatches.length === 0) continue;
      let chunk = textMatches
        .map((m) => m[1])
        .join('')
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&apos;/g, "'");
      const isBold = /<w:b(?:\s*\/>|\s+w:val="(?:true|1)")/i.test(run);
      const isItalic = /<w:i(?:\s*\/>|\s+w:val="(?:true|1)")/i.test(run);
      if (chunk.trim()) {
        if (isBold && isItalic) chunk = `***${chunk}***`;
        else if (isBold) chunk = `**${chunk}**`;
        else if (isItalic) chunk = `*${chunk}*`;
      }
      paraText += chunk;
    }

    const trimmed = paraText.trim();
    if (!trimmed) continue;
    if (isHeading1) lines.push(`# ${trimmed.replace(/\*\*/g, '')}`);
    else if (isHeading2) lines.push(`## ${trimmed.replace(/\*\*/g, '')}`);
    else if (isHeading3) lines.push(`### ${trimmed.replace(/\*\*/g, '')}`);
    else if (isList) lines.push(`- ${trimmed}`);
    else lines.push(trimmed);
  }

  return lines.join('\n\n').trim();
}

/**
 * Best-effort plain text recovery for legacy binary .doc files.
 */
export function extractLegacyDocText(buffer: Buffer): string {
  const asciiMatches = buffer.toString('latin1').match(/[\x20-\x7E\r\n\t]{6,}/g) || [];
  const filtered = asciiMatches
    .map((s) => s.replace(/\s+/g, ' ').trim())
    .filter(
      (s) =>
        s.length >= 6 &&
        /[a-zA-Z]{3,}/.test(s) &&
        !/^(Root Entry|WordDocument|SummaryInformation|DocumentSummaryInformation|Microsoft)/i.test(
          s
        )
    );
  return filtered.slice(0, 200).join('\n');
}

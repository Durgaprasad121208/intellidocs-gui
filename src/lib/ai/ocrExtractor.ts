import axios from 'axios';
import {
  callGeminiContent,
  callOpenAiChat,
  extractAxiosErrorMessage,
  extractDocxXmlFromZip,
  extractLegacyDocText,
  getAiServerConfig,
  normalizeGeminiModel,
  xmlToMarkdown,
} from './openai';

export interface OcrFieldItem {
  label: string;
  value: string;
}

export interface OcrExtractionResult {
  text: string;
  rawText: string;
  contentType: string;
  documentType: string;
  referenceCode?: string;
  detectedDate?: string;
  department?: string;
  language?: string;
  confidence: 'High' | 'Medium' | 'Low';
  summary?: string;
  fields: OcrFieldItem[];
  provider: string;
  model: string;
  ocrUsed: boolean;
}

const IMAGE_MIME_BY_EXT: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.bmp': 'image/bmp',
  '.tif': 'image/tiff',
  '.tiff': 'image/tiff',
  '.svg': 'image/svg+xml',
};

function detectImageMimeType(
  buffer: Buffer,
  contentType: string,
  lowerUrl: string,
  lowerName: string
): string | null {
  if (contentType.startsWith('image/')) {
    return contentType.split(';')[0].trim();
  }
  for (const [ext, mime] of Object.entries(IMAGE_MIME_BY_EXT)) {
    if (lowerUrl.endsWith(ext) || lowerName.endsWith(ext)) {
      return mime;
    }
  }
  // Magic byte fallback for PNG / JPEG / GIF / WEBP
  if (
    buffer.length >= 4 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return 'image/png';
  }
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'image/jpeg';
  }
  if (buffer.subarray(0, 6).toString('ascii').startsWith('GIF8')) {
    return 'image/gif';
  }
  if (
    buffer.length >= 12 &&
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'image/webp';
  }
  return null;
}

const OCR_JSON_INSTRUCTION = `You are an expert OCR and legacy engineering document digitization engine.
Carefully inspect the uploaded/scanned document (including faded text, stamped seals, tables, checkboxes, signatures, handwritten notes, title blocks, and revision tables).
Return ONLY valid JSON matching this exact structure (no markdown code fences outside the JSON string values):
{
  "documentType": "Short document category, e.g. Scanned Engineering Drawing, Legacy Test Report, Vendor Invoice, Purchase Order, Handover Log",
  "referenceCode": "Primary doc/drawing/tag ID if visible, else empty string",
  "detectedDate": "Primary document date if visible, else empty string",
  "department": "Department or discipline if visible, else empty string",
  "language": "Detected language, e.g. English",
  "confidence": "High or Medium or Low",
  "summary": "2-sentence summary of what this old document states and its key approvals/findings",
  "fields": [
    { "label": "Key field label", "value": "Extracted value" }
  ],
  "markdown": "Complete accurate transcription in clean Markdown (# headings, tables, **bold** labels, bullet lists, and [Handwritten: ...] or [Stamp: ...] annotations where present)."
}`;

function parseOcrModelOutput(
  rawResponse: string,
  contentType: string,
  provider: string,
  model: string
): OcrExtractionResult {
  const cleaned = rawResponse
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  try {
    const parsed = JSON.parse(cleaned) as {
      documentType?: string;
      referenceCode?: string;
      detectedDate?: string;
      department?: string;
      language?: string;
      confidence?: string;
      summary?: string;
      fields?: Array<{ label?: string; value?: string }>;
      markdown?: string;
    };
    const markdown = (parsed.markdown || '').trim() || rawResponse.trim();
    const rawConf = (parsed.confidence || '').toLowerCase();
    const confidence: 'High' | 'Medium' | 'Low' =
      rawConf === 'low' ? 'Low' : rawConf === 'medium' ? 'Medium' : 'High';

    return {
      text: markdown,
      rawText: markdown,
      contentType,
      documentType: (parsed.documentType || 'Scanned Document').trim(),
      referenceCode: parsed.referenceCode?.trim() || undefined,
      detectedDate: parsed.detectedDate?.trim() || undefined,
      department: parsed.department?.trim() || undefined,
      language: parsed.language?.trim() || 'English',
      confidence,
      summary: parsed.summary?.trim() || undefined,
      fields: Array.isArray(parsed.fields)
        ? parsed.fields
            .filter((f) => f && f.label && f.value)
            .map((f) => ({ label: String(f.label), value: String(f.value) }))
        : [],
      provider,
      model,
      ocrUsed: true,
    };
  } catch {
    return {
      text: rawResponse.trim(),
      rawText: rawResponse.trim(),
      contentType,
      documentType: 'Scanned Document',
      language: 'English',
      confidence: 'Medium',
      fields: [],
      provider,
      model,
      ocrUsed: true,
    };
  }
}

export async function runDocumentOcr(options: {
  buffer: Buffer;
  fileName?: string;
  contentType?: string;
  fileUrl?: string;
  preferredModel?: string;
  geminiKeyOverride?: string;
}): Promise<OcrExtractionResult> {
  const buffer = options.buffer;
  const contentType = (options.contentType || '').toLowerCase();
  const lowerUrl = (options.fileUrl || '').toLowerCase().split('?')[0];
  const lowerName = (options.fileName || '').toLowerCase();

  const isPdf =
    contentType.includes('pdf') ||
    lowerUrl.endsWith('.pdf') ||
    lowerName.endsWith('.pdf') ||
    buffer.subarray(0, 4).toString('ascii') === '%PDF';

  const imageMime = !isPdf
    ? detectImageMimeType(buffer, contentType, lowerUrl, lowerName)
    : null;

  const isDocx =
    contentType.includes('wordprocessingml') ||
    lowerUrl.endsWith('.docx') ||
    lowerName.endsWith('.docx') ||
    (buffer.length > 2 &&
      buffer[0] === 0x50 &&
      buffer[1] === 0x4b &&
      !imageMime);

  const isLegacyDoc =
    !isDocx &&
    (contentType.includes('msword') ||
      lowerUrl.endsWith('.doc') ||
      lowerName.endsWith('.doc'));

  if (isDocx) {
    const xml = extractDocxXmlFromZip(buffer);
    if (xml) {
      const text = xmlToMarkdown(xml);
      return {
        text,
        rawText: text,
        contentType: 'application/docx',
        documentType: 'Word Document (.docx)',
        language: 'English',
        confidence: 'High',
        fields: [
          { label: 'Format', value: 'DOCX XML' },
          { label: 'File name', value: options.fileName || 'Document.docx' },
        ],
        provider: 'local-parser',
        model: 'docx-xml',
        ocrUsed: false,
      };
    }
  }

  const isText =
    contentType.startsWith('text/') ||
    contentType.includes('json') ||
    lowerUrl.endsWith('.txt') ||
    lowerUrl.endsWith('.md') ||
    lowerUrl.endsWith('.csv') ||
    lowerName.endsWith('.txt') ||
    lowerName.endsWith('.md') ||
    lowerName.endsWith('.csv');

  if (isText && !imageMime) {
    const text = buffer.toString('utf-8');
    return {
      text,
      rawText: text,
      contentType: contentType || 'text/plain',
      documentType: 'Plain Text Document',
      language: 'English',
      confidence: 'High',
      fields: [{ label: 'Encoding', value: 'UTF-8' }],
      provider: 'local-parser',
      model: 'utf8-text',
      ocrUsed: false,
    };
  }

  const {
    geminiKey,
    geminiModel: defaultGeminiModel,
    openAiKey,
    openAiProjectId,
    openAiModel: defaultOpenAiModel,
  } = getAiServerConfig(options.geminiKeyOverride);

  if (isLegacyDoc) {
    const rawRecovered = extractLegacyDocText(buffer);
    if (rawRecovered && !geminiKey && !openAiKey) {
      return {
        text: rawRecovered,
        rawText: rawRecovered,
        contentType: 'application/msword',
        documentType: 'Legacy Word Document (.doc)',
        language: 'English',
        confidence: 'Medium',
        summary: 'Recovered readable text blocks from a legacy binary .doc file.',
        fields: [{ label: 'Format', value: 'Legacy Binary .DOC' }],
        provider: 'local-parser',
        model: 'legacy-doc-extractor',
        ocrUsed: true,
      };
    }
  }

  if (!isPdf && !imageMime && !isLegacyDoc) {
    return {
      text: '',
      rawText: '',
      contentType: contentType || 'application/octet-stream',
      documentType: 'Unsupported Binary File',
      confidence: 'Low',
      fields: [],
      provider: 'none',
      model: 'none',
      ocrUsed: false,
    };
  }

  const requestedModel = (options.preferredModel || '').trim();
  const requestedGemini = requestedModel.startsWith('gemini');
  const tryGeminiFirst = requestedModel ? requestedGemini : Boolean(geminiKey);
  const effectiveMime = isPdf ? 'application/pdf' : imageMime || 'image/png';
  const base64Data = buffer.toString('base64');

  let geminiError: string | null = null;

  if (tryGeminiFirst && geminiKey) {
    try {
      const promptParts = isLegacyDoc
        ? [
            {
              text: `${OCR_JSON_INSTRUCTION}\n\nClean up and structure these extracted text segments from a legacy .doc file:\n\n${extractLegacyDocText(buffer)}`,
            },
          ]
        : [
            { text: OCR_JSON_INSTRUCTION },
            {
              inlineData: {
                mimeType:
                  effectiveMime === 'image/svg+xml' ? 'image/png' : effectiveMime,
                data: base64Data,
              },
            },
          ];

      const res = await callGeminiContent({
        apiKey: geminiKey,
        model: requestedModel
          ? normalizeGeminiModel(requestedModel)
          : defaultGeminiModel,
        parts: promptParts,
        temperature: 0.1,
        responseMimeType: 'application/json',
      });
      return parseOcrModelOutput(res.text, effectiveMime, 'gemini', res.model);
    } catch (err) {
      geminiError = extractAxiosErrorMessage(err, 'Gemini OCR failed');
    }
  }

  if (openAiKey && (!requestedGemini || !geminiKey || geminiError)) {
    try {
      const openAiModel =
        requestedModel && !requestedGemini ? requestedModel : defaultOpenAiModel;
      const contentParts: unknown[] = isLegacyDoc
        ? [
            {
              type: 'text',
              text: `${OCR_JSON_INSTRUCTION}\n\nClean up and structure these extracted text segments from a legacy .doc file:\n\n${extractLegacyDocText(buffer)}`,
            },
          ]
        : isPdf
          ? [
              { type: 'text', text: OCR_JSON_INSTRUCTION },
              {
                type: 'file',
                file: {
                  filename: options.fileName?.trim() || 'document.pdf',
                  file_data: `data:application/pdf;base64,${base64Data}`,
                },
              },
            ]
          : [
              { type: 'text', text: OCR_JSON_INSTRUCTION },
              {
                type: 'image_url',
                image_url: {
                  url: `data:${effectiveMime};base64,${base64Data}`,
                  detail: 'high',
                },
              },
            ];

      const res = await callOpenAiChat({
        apiKey: openAiKey,
        projectId: openAiProjectId,
        model: openAiModel,
        messages: [{ role: 'user', content: contentParts }],
        temperature: 0.1,
      });
      return parseOcrModelOutput(res.text, effectiveMime, 'openai', res.model);
    } catch (err) {
      const openAiErr = extractAxiosErrorMessage(err, 'OpenAI OCR failed');
      throw new Error(
        geminiError
          ? `Gemini OCR failed (${geminiError}); OpenAI fallback failed (${openAiErr}).`
          : openAiErr
      );
    }
  }

  if (geminiError) {
    throw new Error(geminiError);
  }

  throw new Error(
    'GEMINI_API_KEY or OPENAI_API_KEY is required to run OCR on scanned images and PDFs.'
  );
}

/**
 * Downloads a remote file URL into a Buffer and detects its MIME type.
 */
export async function fetchDocumentBuffer(fileUrl: string): Promise<{
  buffer: Buffer;
  contentType: string;
}> {
  const fileRes = await axios.get<ArrayBuffer>(fileUrl, {
    responseType: 'arraybuffer',
    timeout: 30000,
  });
  return {
    buffer: Buffer.from(fileRes.data),
    contentType: String(fileRes.headers['content-type'] || ''),
  };
}

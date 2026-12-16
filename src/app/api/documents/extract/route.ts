import { NextRequest, NextResponse } from 'next/server';
import axios from 'axios';
import zlib from 'zlib';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

interface ExtractBody {
  url?: string;
  fileName?: string;
}

function extractDocxXmlFromZip(buffer: Buffer): string | null {
  let offset = 0;
  while (offset + 30 < buffer.length) {
    // Local file header signature 0x04034b50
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
      // Data descriptor used; scan forward for next local file header
      const nextSig = buffer.indexOf(Buffer.from([0x50, 0x4b, 0x03, 0x04]), dataStart);
      if (nextSig === -1) break;
      offset = nextSig;
    } else {
      offset = dataEnd;
    }
  }
  return null;
}

function xmlToMarkdown(xml: string): string {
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
      const textMatches = Array.from(run.matchAll(/<w:t(?:\s[^>]*)?>([\s\S]*?)<\/w:t>/g));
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
 * POST /api/documents/extract
 * Fetches an uploaded document URL and extracts its readable text.
 */
export async function POST(req: NextRequest) {
  let body: ExtractBody = {};
  try {
    body = (await req.json()) as ExtractBody;
  } catch {
    return NextResponse.json({ message: 'Invalid JSON body' }, { status: 400 });
  }

  const fileUrl = body.url?.trim();
  if (!fileUrl) {
    return NextResponse.json({ message: 'Document URL is required' }, { status: 400 });
  }

  try {
    const fileRes = await axios.get<ArrayBuffer>(fileUrl, {
      responseType: 'arraybuffer',
      timeout: 30000,
    });
    const buffer = Buffer.from(fileRes.data);
    const contentType = String(fileRes.headers['content-type'] || '').toLowerCase();
    const lowerUrl = fileUrl.toLowerCase();
    const lowerName = (body.fileName || '').toLowerCase();

    const isPdf =
      contentType.includes('pdf') ||
      lowerUrl.endsWith('.pdf') ||
      lowerName.endsWith('.pdf') ||
      buffer.subarray(0, 4).toString('ascii') === '%PDF';

    if (isPdf) {
      const geminiKey =
        process.env.GEMINI_API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY;
      if (!geminiKey) {
        return NextResponse.json(
          { message: 'GEMINI_API_KEY is required to extract PDF text.' },
          { status: 400 }
        );
      }
      const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent?key=${encodeURIComponent(geminiKey)}`;
      const aiRes = await axios.post(
        geminiUrl,
        {
          contents: [
            {
              parts: [
                {
                  text: 'Extract the complete content of this PDF document as clean Markdown, preserving headings (#, ##), bold (**text**), italic (*text*), bullet lists (- item), and links. Return only the Markdown document without extra commentary.',
                },
                {
                  inlineData: {
                    mimeType: 'application/pdf',
                    data: buffer.toString('base64'),
                  },
                },
              ],
            },
          ],
        },
        { timeout: 120000 }
      );
      const text =
        aiRes.data?.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
      return NextResponse.json({
        data: { text, contentType: 'application/pdf' },
        message: 'PDF content extracted',
      });
    }

    const isDocx =
      contentType.includes('wordprocessingml') ||
      lowerUrl.endsWith('.docx') ||
      lowerName.endsWith('.docx') ||
      (buffer.length > 2 && buffer[0] === 0x50 && buffer[1] === 0x4b);

    if (isDocx) {
      const xml = extractDocxXmlFromZip(buffer);
      if (xml) {
        return NextResponse.json({
          data: { text: xmlToMarkdown(xml), contentType: 'application/docx' },
          message: 'DOCX content extracted',
        });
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

    if (isText) {
      return NextResponse.json({
        data: { text: buffer.toString('utf-8'), contentType },
        message: 'Text content extracted',
      });
    }

    return NextResponse.json({
      data: { text: '', contentType },
      message: 'Unsupported binary format for inline text extraction',
    });
  } catch (error: unknown) {
    const err = error as { message?: string };
    return NextResponse.json(
      { message: err.message || 'Failed to extract document content' },
      { status: 500 }
    );
  }
}

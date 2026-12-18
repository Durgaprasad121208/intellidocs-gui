import { NextRequest, NextResponse } from 'next/server';
import { fetchDocumentBuffer, runDocumentOcr } from '@/lib/ai/ocrExtractor';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

interface ExtractBody {
  url?: string;
  fileName?: string;
  model?: string;
}

/**
 * POST /api/documents/extract
 * Fetches an uploaded document URL and extracts readable text/OCR output.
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
    return NextResponse.json(
      { message: 'Document URL is required' },
      { status: 400 }
    );
  }

  try {
    const geminiKeyOverride = req.headers.get('x-gemini-api-key') || undefined;
    const { buffer, contentType } = await fetchDocumentBuffer(fileUrl);
    const result = await runDocumentOcr({
      buffer,
      fileName: body.fileName,
      contentType,
      fileUrl,
      preferredModel: body.model,
      geminiKeyOverride,
    });

    return NextResponse.json({
      data: result,
      message: result.text
        ? 'Document content extracted successfully'
        : 'Unsupported binary format for inline text extraction',
    });
  } catch (error: unknown) {
    const msg =
      error instanceof Error ? error.message : 'Failed to extract document';
    return NextResponse.json({ message: msg }, { status: 500 });
  }
}

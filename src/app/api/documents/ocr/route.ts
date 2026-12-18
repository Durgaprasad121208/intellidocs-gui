import { NextRequest, NextResponse } from 'next/server';
import { fetchDocumentBuffer, runDocumentOcr } from '@/lib/ai/ocrExtractor';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

/**
 * POST /api/documents/ocr
 * Accepts either multipart FormData (file upload) or JSON ({ url, base64, mimeType, fileName, model })
 * and extracts OCR text, structured fields, and Markdown from old scanned documents.
 */
export async function POST(req: NextRequest) {
  const geminiKeyOverride = req.headers.get('x-gemini-api-key') || undefined;
  const reqContentType = (req.headers.get('content-type') || '').toLowerCase();

  try {
    if (reqContentType.includes('multipart/form-data')) {
      const formData = await req.formData();
      const uploadedFile = formData.get('file');
      const preferredModel = String(formData.get('model') || '');

      if (!(uploadedFile instanceof File)) {
        return NextResponse.json(
          { message: 'Please attach a file for OCR scanning.' },
          { status: 400 }
        );
      }

      const arrayBuf = await uploadedFile.arrayBuffer();
      const buffer = Buffer.from(arrayBuf);
      const result = await runDocumentOcr({
        buffer,
        fileName: uploadedFile.name,
        contentType: uploadedFile.type,
        preferredModel,
        geminiKeyOverride,
      });

      return NextResponse.json({
        data: result,
        message: 'OCR scan completed successfully',
      });
    }

    const body = (await req.json()) as {
      url?: string;
      base64?: string;
      mimeType?: string;
      fileName?: string;
      model?: string;
    };

    if (body.base64) {
      const match = body.base64.match(/^data:([^;]+);base64,(.+)$/);
      const mime = match ? match[1] : body.mimeType || 'image/png';
      const rawB64 = match ? match[2] : body.base64;
      const buffer = Buffer.from(rawB64, 'base64');

      const result = await runDocumentOcr({
        buffer,
        fileName: body.fileName || 'scanned-document',
        contentType: mime,
        preferredModel: body.model,
        geminiKeyOverride,
      });

      return NextResponse.json({
        data: result,
        message: 'OCR scan completed successfully',
      });
    }

    if (body.url?.trim()) {
      const { buffer, contentType } = await fetchDocumentBuffer(body.url.trim());
      const result = await runDocumentOcr({
        buffer,
        fileName: body.fileName,
        contentType,
        fileUrl: body.url.trim(),
        preferredModel: body.model,
        geminiKeyOverride,
      });

      return NextResponse.json({
        data: result,
        message: 'OCR scan completed successfully',
      });
    }

    return NextResponse.json(
      { message: 'Provide a file upload, base64 image/PDF, or document URL.' },
      { status: 400 }
    );
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'OCR processing failed';
    return NextResponse.json({ message: msg }, { status: 500 });
  }
}

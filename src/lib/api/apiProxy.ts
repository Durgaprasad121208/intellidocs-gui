import { NextRequest, NextResponse } from 'next/server';
import axios, { type Method } from 'axios';
import { BACKEND_BASE_URL, getBackendBaseUrl } from '@/config/env';

export { BACKEND_BASE_URL };

export interface ProxyOptions {
  targetPath: string;
  responseType?: 'json' | 'arraybuffer';
  bodyOverride?: unknown;
}

/**
 * Proxies an incoming Next.js App Router API request to the Spring Boot backend
 * server-side using Axios, eliminating browser CORS issues.
 */
export async function proxyApiRequest(
  req: NextRequest,
  { targetPath, responseType = 'json', bodyOverride }: ProxyOptions
): Promise<NextResponse> {
  const url = new URL(req.url);
  const backendBaseUrl = getBackendBaseUrl();
  const backendPathname = (() => {
    try {
      return new URL(backendBaseUrl).pathname.replace(/\/+$/, '');
    } catch {
      return '';
    }
  })();
  const resolvedTargetPath =
    backendPathname.startsWith('/api') && targetPath.startsWith('/api/')
      ? targetPath.slice(4)
      : targetPath;
  const targetUrl = `${backendBaseUrl}${resolvedTargetPath}${url.search}`;

  const headers: Record<string, string> = {};
  req.headers.forEach((value, key) => {
    const lowerKey = key.toLowerCase();
    if (!['host', 'connection', 'content-length', 'origin', 'referer'].includes(lowerKey)) {
      headers[lowerKey] = value;
    }
  });

  let data: unknown = undefined;
  if (bodyOverride !== undefined) {
    data = bodyOverride;
  } else if (!['GET', 'HEAD'].includes(req.method)) {
    const contentType = req.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      try {
        data = await req.json();
      } catch {
        data = undefined;
      }
    } else {
      try {
        const buffer = await req.arrayBuffer();
        if (buffer.byteLength > 0) {
          data = Buffer.from(buffer);
        }
      } catch {
        data = undefined;
      }
    }
  }

  try {
    const response = await axios({
      url: targetUrl,
      method: req.method as Method,
      headers,
      data,
      responseType,
      validateStatus: () => true,
      timeout: 60000,
    });

    if (response.status === 204) {
      return new NextResponse(null, { status: 204 });
    }

    if (responseType === 'arraybuffer') {
      if (response.status >= 200 && response.status < 300) {
        const resHeaders: Record<string, string> = {
          'Content-Type': String(response.headers['content-type'] || 'application/octet-stream'),
        };
        if (response.headers['content-disposition']) {
          resHeaders['Content-Disposition'] = String(response.headers['content-disposition']);
        }
        return new NextResponse(response.data, {
          status: response.status,
          headers: resHeaders,
        });
      }
      try {
        const text = Buffer.from(response.data).toString('utf8');
        return NextResponse.json(JSON.parse(text), { status: response.status });
      } catch {
        return NextResponse.json({ message: 'Failed to download file.' }, { status: response.status });
      }
    }

    const resData = response.data !== undefined ? response.data : null;
    return NextResponse.json(resData, { status: response.status });
  } catch (error: unknown) {
    const err = error as {
      response?: { status?: number; data?: unknown };
      status?: number;
      message?: string;
    };
    if (err?.response) {
      const status = err.response.status || 500;
      const errorData =
        err.response.data !== undefined ? err.response.data : { message: err.message };
      return NextResponse.json(errorData, { status });
    }
    const status = err?.status || 500;
    return NextResponse.json({ message: err?.message || 'Internal Server Error' }, { status });
  }
}

export default proxyApiRequest;

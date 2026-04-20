import { NextRequest, NextResponse } from 'next/server';
import { fetchImageResponse, findLogoUrl } from '../../../lib/logoExtractor';

const DEFAULT_SIZE = 256;

function parseSize(sizeParam: string | null) {
  const size = Number(sizeParam ?? DEFAULT_SIZE);
  if (Number.isNaN(size) || size <= 0 || size > 1024) {
    return DEFAULT_SIZE;
  }
  return size;
}

function getGoogleFaviconUrl(domain: string, size: number) {
  return `https://t3.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=${encodeURIComponent(
    domain
  )}&size=${size}`;
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const domain = searchParams.get('domain');
  const method = searchParams.get('method') || 'quick';
  const size = parseSize(searchParams.get('size'));

  if (!domain) {
    return NextResponse.json({ error: 'Domain parameter required' }, { status: 400 });
  }

  const googleLogoUrl = getGoogleFaviconUrl(domain, size);

  const buildImageResponse = async (sourceUrl: string) => {
    const response = await fetchImageResponse(sourceUrl);
    const buffer = await response.arrayBuffer();
    return new NextResponse(buffer, {
      headers: {
        'Content-Type': response.headers.get('content-type') || 'image/png',
        'Cache-Control': 'public, max-age=86400',
        'X-Logo-Source': sourceUrl,
        'Access-Control-Expose-Headers': 'X-Logo-Source',
      },
    });
  };

  if (method === 'quick') {
    try {
      return await buildImageResponse(googleLogoUrl);
    } catch {
      return NextResponse.json({ error: 'Failed to retrieve logo' }, { status: 500 });
    }
  }

  try {
    const fallbackUrl = await findLogoUrl(domain, size);
    return await buildImageResponse(fallbackUrl);
  } catch {
    try {
      return await buildImageResponse(googleLogoUrl);
    } catch {
      return NextResponse.json({ error: 'Failed to retrieve logo' }, { status: 500 });
    }
  }
}

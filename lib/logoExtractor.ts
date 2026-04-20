import { parse } from 'node-html-parser';

const DEFAULT_USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';

function normalizeDomain(domain: string) {
  if (domain.startsWith('http://') || domain.startsWith('https://')) {
    return domain;
  }
  return `https://${domain}`;
}

function resolveLogoUrl(logoUrl: string, baseUrl: string) {
  try {
    return new URL(logoUrl, baseUrl).toString();
  } catch {
    return logoUrl;
  }
}

async function fetchWithTimeout(url: string, init: RequestInit = {}, timeout = 5000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);

  try {
    const response = await fetch(url, {
      ...init,
      signal: controller.signal,
      headers: {
        'User-Agent': DEFAULT_USER_AGENT,
        ...init.headers,
      },
    });
    return response;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchHTML(domain: string): Promise<string> {
  const normalized = normalizeDomain(domain);
  const response = await fetchWithTimeout(normalized, { method: 'GET' }, 5000);
  if (!response.ok) {
    throw new Error(`Failed to fetch HTML: ${response.status}`);
  }
  return await response.text();
}

function getIconFromSelectors(root: ReturnType<typeof parse>, selectors: string[], baseUrl: string): string | null {
  for (const selector of selectors) {
    const element = root.querySelector(selector);
    const url = element?.getAttribute('content') || element?.getAttribute('href');
    if (url) {
      return resolveLogoUrl(url, baseUrl);
    }
  }
  return null;
}

export function extractLogoFromHTML(html: string, baseUrl: string): string | null {
  const root = parse(html);

  const metaSelectors = [
    'meta[property="og:image"]',
    'meta[property="og:image:url"]',
    'meta[name="twitter:image"]',
    'meta[name="twitter:image:src"]',
    'meta[itemprop="image"]',
  ];

  const linkSelectors = [
    'link[rel="apple-touch-icon"]',
    'link[rel="apple-touch-icon-precomposed"]',
    'link[rel="icon"]',
    'link[rel="shortcut icon"]',
    'link[rel="mask-icon"]',
  ];

  const openGraphImage = getIconFromSelectors(root, metaSelectors, baseUrl);
  if (openGraphImage) {
    return openGraphImage;
  }

  return getIconFromSelectors(root, linkSelectors, baseUrl);
}

export async function findLogoUrl(domain: string, size: number): Promise<string> {
  const normalized = normalizeDomain(domain);

  try {
    const html = await fetchHTML(normalized);
    const logoUrl = extractLogoFromHTML(html, normalized);
    if (logoUrl) {
      return logoUrl;
    }
  } catch {
    // ignore and fallback to favicon service
  }

  return `https://t3.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=${encodeURIComponent(
    normalized
  )}&size=${size}`;
}

export async function fetchImageResponse(url: string) {
  const response = await fetchWithTimeout(url, { method: 'GET' }, 7000);
  if (!response.ok) {
    throw new Error(`Failed to fetch image: ${response.status}`);
  }
  const contentType = response.headers.get('content-type');
  if (!contentType?.startsWith('image/')) {
    throw new Error('Remote URL did not return an image');
  }
  return response;
}

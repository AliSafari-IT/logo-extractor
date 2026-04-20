'use client';

import Image from 'next/image';
import { useEffect, useState, type FormEvent } from 'react';

export function LogoDisplay() {
  const [domain, setDomain] = useState('');
  const [logo, setLogo] = useState('');
  const [logoBlob, setLogoBlob] = useState<Blob | null>(null);
  const [sourceUrl, setSourceUrl] = useState('');
  const [fetchedDomain, setFetchedDomain] = useState('');
  const [error, setError] = useState('');
  const [size, setSize] = useState('256');
  const [method, setMethod] = useState<'quick' | 'robust'>('quick');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    return () => {
      if (logo) URL.revokeObjectURL(logo);
    };
  }, [logo]);

  const fetchLogo = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setCopied(false);
    const trimmed = domain.trim();
    if (!trimmed) {
      setError('Please enter a domain name.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(
        `/api/logo?domain=${encodeURIComponent(trimmed)}&size=${encodeURIComponent(size)}&method=${method}`
      );
      if (!response.ok) throw new Error('Failed to fetch logo');
      const blob = await response.blob();
      const src = response.headers.get('X-Logo-Source') || '';
      if (logo) URL.revokeObjectURL(logo);
      setLogo(URL.createObjectURL(blob));
      setLogoBlob(blob);
      setSourceUrl(src);
      setFetchedDomain(trimmed);
    } catch {
      setError('Failed to retrieve logo. Please try again.');
      setLogo('');
      setLogoBlob(null);
      setSourceUrl('');
      setFetchedDomain('');
    } finally {
      setLoading(false);
    }
  };

  const getFilename = () => {
    const base = fetchedDomain
      .replace(/^https?:\/\//, '')
      .replace(/\/.*$/, '')
      .replace(/[^a-zA-Z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .toLowerCase();
    const type = logoBlob?.type || 'image/png';
    const extMap: Record<string, string> = {
      'image/png': 'png',
      'image/jpeg': 'jpg',
      'image/jpg': 'jpg',
      'image/gif': 'gif',
      'image/webp': 'webp',
      'image/svg+xml': 'svg',
      'image/x-icon': 'ico',
      'image/vnd.microsoft.icon': 'ico',
    };
    const ext = extMap[type.toLowerCase()] || 'png';
    return `${base || 'logo'}.${ext}`;
  };

  const downloadLogo = () => {
    if (!logo) return;
    const link = document.createElement('a');
    link.href = logo;
    link.download = getFilename();
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const copySource = async () => {
    if (!sourceUrl) return;
    try {
      await navigator.clipboard.writeText(sourceUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setError('Failed to copy to clipboard.');
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={fetchLogo} className="grid gap-4">
        <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
          <label className="sr-only" htmlFor="domain">
            Website domain
          </label>
          <input
            id="domain"
            type="text"
            placeholder="Enter domain (e.g., realo.be)"
            value={domain}
            onChange={(event) => setDomain(event.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-slate-900 shadow-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
          />
          <button
            type="submit"
            disabled={loading}
            className="rounded-xl bg-sky-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-sky-700 disabled:opacity-60"
          >
            {loading ? 'Loading…' : 'Get Logo'}
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-[1fr_1fr]">
          <label className="block text-sm text-slate-700">
            Size
            <select
              value={size}
              onChange={(event) => setSize(event.target.value)}
              className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
            >
              <option value="64">64</option>
              <option value="128">128</option>
              <option value="256">256</option>
              <option value="512">512</option>
            </select>
          </label>

          <label className="block text-sm text-slate-700">
            Method
            <select
              value={method}
              onChange={(event) => setMethod(event.target.value as 'quick' | 'robust')}
              className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
            >
              <option value="quick">Quick (Google favicon)</option>
              <option value="robust">Robust (OG + favicon fallback)</option>
            </select>
          </label>
        </div>
      </form>

      {error ? <p className="text-sm text-red-600">{error}</p> : null}

      {logo ? (
        <div className="space-y-4 rounded-3xl border border-slate-200 bg-slate-100 p-6 text-center">
          <p className="text-sm text-slate-500">Fetched logo preview</p>
          <div className="mx-auto inline-flex h-[256px] w-[256px] items-center justify-center overflow-hidden rounded-3xl bg-white shadow-sm">
            <Image src={logo} alt="Website logo" width={256} height={256} unoptimized />
          </div>
          <div className="flex justify-center">
            <button
              type="button"
              onClick={downloadLogo}
              className="rounded-lg bg-sky-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-sky-700"
            >
              Download as {getFilename()}
            </button>
          </div>
          {sourceUrl ? (
            <div className="flex flex-col items-stretch gap-2 rounded-xl border border-slate-200 bg-white p-3 text-left sm:flex-row sm:items-center">
              <a
                href={sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="min-w-0 flex-1 truncate text-xs text-sky-700 hover:underline"
                title={sourceUrl}
              >
                {sourceUrl}
              </a>
              <button
                type="button"
                onClick={copySource}
                className="shrink-0 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-700"
              >
                {copied ? 'Copied!' : 'Copy link'}
              </button>
            </div>
          ) : null}
        </div>
      ) : (
        <div className="rounded-3xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-sm text-slate-500">
          Enter a domain and click Get Logo to preview the extracted logo.
        </div>
      )}
    </div>
  );
}

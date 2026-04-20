import { LogoDisplay } from '../components/LogoDisplay';

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <div className="mx-auto max-w-4xl px-6 py-16">
        <div className="rounded-3xl border border-slate-200 bg-white p-10 shadow-xl shadow-slate-200/40">
          <div className="mb-10 flex items-center gap-6">
            <img src="/logo.svg" alt="Logo Extractor" className="h-16 w-16" />
            <div className="space-y-4">
              <p className="text-sm uppercase tracking-[0.24em] text-slate-500">logo-extractor</p>
              <h1 className="text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl">
                Website Logo Extractor
              </h1>
              <p className="max-w-2xl text-base leading-7 text-slate-600">
                Enter a domain to retrieve the website logo using a fast, production-ready Next.js API.
                Choose between the quick Google favicon method or the robust Open Graph + icon fallback flow.
              </p>
            </div>
          </div>

          <LogoDisplay />
        </div>
      </div>
    </main>
  );
}

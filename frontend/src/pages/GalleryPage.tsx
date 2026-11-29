import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { listFiles } from '../lib/apiClient';
import type { CompatibilityVerdict } from '../types/api';

function verdictBadgeClass(verdict: CompatibilityVerdict | null): string {
  switch (verdict) {
    case 'Resurrected':
      return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30';
    case 'Haunted':
      return 'bg-amber-500/15 text-amber-300 border-amber-500/30';
    case 'BeyondRepair':
      return 'bg-rose-500/15 text-rose-300 border-rose-500/30';
    default:
      return 'bg-slate-800 text-slate-300 border-slate-700';
  }
}

export function GalleryPage() {
  const [q, setQ] = useState('');
  const [actionScript, setActionScript] = useState('');
  const [verdict, setVerdict] = useState('');
  const [yearInput, setYearInput] = useState('');
  const [page, setPage] = useState(1);
  const [sessionTick, setSessionTick] = useState(0);
  const pageSize = 12;

  const parsedYear = yearInput.trim() ? Number(yearInput.trim()) : undefined;
  const validYear =
    typeof parsedYear === 'number' && Number.isInteger(parsedYear) && parsedYear > 0
      ? parsedYear
      : undefined;

  const query = useQuery({
    queryKey: ['files', { page, pageSize, q, actionScript, verdict, validYear, sessionTick }],
    queryFn: () =>
      listFiles({
        page,
        pageSize,
        q: q.trim() || undefined,
        actionScript: actionScript || undefined,
        verdict: verdict || undefined,
        year: validYear,
      }),
  });

  const payload = query.data?.data;
  const usedDemo = query.data?.usedDemo ?? false;
  const totalPages = payload ? Math.max(1, Math.ceil(payload.total / payload.pageSize)) : 1;

  return (
    <Layout usedDemo={usedDemo} onSessionChange={() => setSessionTick((n) => n + 1)}>
      <div className="space-y-6">
        <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-white">Approved SWF Archive</h1>
              <p className="mt-1 text-sm text-slate-400">
                Browse preserved Flash artifacts, static autopsy verdicts, and self-hosted Ruffle playback.
              </p>
            </div>
            <Link
              to="/upload"
              className="inline-flex items-center justify-center px-4 py-2 rounded-xl text-sm font-semibold bg-amber-400 text-slate-950 hover:bg-amber-300 transition-colors"
            >
              Upload SWF
            </Link>
          </div>

          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <input
              type="search"
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(1);
              }}
              placeholder="Search title, author, source..."
              aria-label="Search files"
              className="lg:col-span-2 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-slate-100 placeholder:text-slate-500"
            />

            <select
              value={actionScript}
              onChange={(e) => {
                setActionScript(e.target.value);
                setPage(1);
              }}
              aria-label="ActionScript filter"
              className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-slate-100"
            >
              <option value="">All ActionScript</option>
              <option value="AS1">AS1</option>
              <option value="AS2">AS2</option>
              <option value="AS3">AS3</option>
              <option value="None">None</option>
            </select>

            <select
              value={verdict}
              onChange={(e) => {
                setVerdict(e.target.value);
                setPage(1);
              }}
              aria-label="Compatibility verdict filter"
              className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-slate-100"
            >
              <option value="">All Verdicts</option>
              <option value="Resurrected">Resurrected</option>
              <option value="Haunted">Haunted</option>
              <option value="BeyondRepair">BeyondRepair</option>
            </select>

            <input
              type="number"
              value={yearInput}
              onChange={(e) => {
                setYearInput(e.target.value);
                setPage(1);
              }}
              placeholder="Year (e.g. 2008)"
              aria-label="Release year filter"
              className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-slate-100 placeholder:text-slate-500"
            />
          </div>
        </section>

        {query.isLoading && (
          <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-8 text-center text-sm text-slate-400">
            Loading archive entries...
          </div>
        )}

        {query.isError && (
          <div className="rounded-xl border border-rose-800 bg-rose-950/60 p-6 text-sm text-rose-200">
            {query.error instanceof Error ? query.error.message : 'Unable to load archive entries.'}
          </div>
        )}

        {payload && payload.items.length === 0 && (
          <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-8 text-center text-sm text-slate-400">
            No approved SWF files match the active filters.
          </div>
        )}

        {payload && payload.items.length > 0 && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {payload.items.map((item) => (
                <Link
                  key={item.id}
                  to={`/files/${item.id}`}
                  className="group rounded-2xl border border-slate-800 bg-slate-900/70 hover:border-amber-400/50 hover:bg-slate-900 transition-all p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="text-base font-semibold text-white group-hover:text-amber-300 transition-colors">
                        {item.title}
                      </h2>
                      <span
                        className={`shrink-0 px-2.5 py-0.5 rounded-full text-xs font-medium border ${verdictBadgeClass(
                          item.verdict
                        )}`}
                      >
                        {item.verdict ?? 'Unanalysed'}
                      </span>
                    </div>

                    <div className="text-xs text-slate-400 space-y-1">
                      <div>
                        <span className="text-slate-500">Author:</span> {item.author || 'Unknown'}
                        {item.year ? ` • ${item.year}` : ''}
                      </div>
                      <div>
                        <span className="text-slate-500">Source:</span> {item.source}
                      </div>
                      <div>
                        <span className="text-slate-500">License:</span> {item.license}
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
                    <span className="font-mono text-amber-300/90">
                      {item.actionScript ? `ActionScript: ${item.actionScript}` : 'AS: Pending'}
                    </span>
                    <span className="text-slate-400 group-hover:text-white">Inspect Autopsy -&gt;</span>
                  </div>
                </Link>
              ))}
            </div>

            <div className="flex items-center justify-between pt-2 text-sm text-slate-400">
              <span>
                Page {payload.page} of {totalPages} ({payload.total} total)
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-900 text-slate-200 disabled:opacity-40 cursor-pointer"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-900 text-slate-200 disabled:opacity-40 cursor-pointer"
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </Layout>
  );
}

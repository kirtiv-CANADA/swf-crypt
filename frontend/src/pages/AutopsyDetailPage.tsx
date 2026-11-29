import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { RufflePlayer } from '../components/RufflePlayer';
import { getFileContentUrl, getFileDetail } from '../lib/apiClient';

export function AutopsyDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [sessionTick, setSessionTick] = useState(0);

  const detailQuery = useQuery({
    queryKey: ['file-detail', id, sessionTick],
    queryFn: () => getFileDetail(id!),
    enabled: Boolean(id),
  });

  const file = detailQuery.data?.data;
  const usedDemo = detailQuery.data?.usedDemo ?? false;
  const swfUrl = file && !usedDemo ? getFileContentUrl(file.id) : null;

  return (
    <Layout usedDemo={usedDemo} onSessionChange={() => setSessionTick((n) => n + 1)}>
      <div className="space-y-6">
        <div className="flex items-center justify-between gap-4">
          <Link to="/" className="text-sm text-amber-300 hover:underline">
            &lt;- Back to Archive Gallery
          </Link>
          {file && (
            <span className="text-xs px-2.5 py-1 rounded-full border border-slate-700 bg-slate-900 text-slate-300">
              Review Status: {file.status}
            </span>
          )}
        </div>

        {detailQuery.isLoading && (
          <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-8 text-center text-sm text-slate-400">
            Loading autopsy report...
          </div>
        )}

        {detailQuery.isError && (
          <div className="rounded-xl border border-rose-800 bg-rose-950/60 p-6 text-sm text-rose-200">
            {detailQuery.error instanceof Error ? detailQuery.error.message : 'Unable to load file details.'}
          </div>
        )}

        {file && (
          <>
            <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
              <h1 className="text-2xl font-bold text-white">{file.title}</h1>
              <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs text-slate-300">
                <div className="rounded-xl bg-slate-950/80 border border-slate-800 p-3">
                  <div className="text-slate-500">Author & Year</div>
                  <div className="mt-1 font-medium">
                    {file.author || 'Unknown'} {file.year ? `(${file.year})` : ''}
                  </div>
                </div>
                <div className="rounded-xl bg-slate-950/80 border border-slate-800 p-3">
                  <div className="text-slate-500">License & Source</div>
                  <div className="mt-1 font-medium">
                    {file.license} • {file.source}
                  </div>
                </div>
                <div className="rounded-xl bg-slate-950/80 border border-slate-800 p-3">
                  <div className="text-slate-500">Size</div>
                  <div className="mt-1 font-mono">{file.sizeBytes.toLocaleString()} bytes</div>
                </div>
                <div className="rounded-xl bg-slate-950/80 border border-slate-800 p-3">
                  <div className="text-slate-500">SHA-256</div>
                  <div className="mt-1 font-mono truncate" title={file.sha256}>
                    {file.sha256}
                  </div>
                </div>
              </div>
            </section>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <RufflePlayer swfUrl={swfUrl} title={file.title} />

              <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 space-y-4">
                <h2 className="text-lg font-semibold text-white">Static Autopsy & Job Telemetry</h2>

                {file.report ? (
                  <div className="space-y-3 text-sm">
                    <div className="grid grid-cols-3 gap-2.5">
                      <div className="rounded-xl bg-slate-950 border border-slate-800 p-3">
                        <div className="text-xs text-slate-500">Verdict</div>
                        <div className="mt-1 font-semibold text-amber-300">{file.report.verdict}</div>
                      </div>
                      <div className="rounded-xl bg-slate-950 border border-slate-800 p-3">
                        <div className="text-xs text-slate-500">ActionScript</div>
                        <div className="mt-1 font-mono text-slate-100">{file.report.actionScript}</div>
                      </div>
                      <div className="rounded-xl bg-slate-950 border border-slate-800 p-3">
                        <div className="text-xs text-slate-500">SWF Version</div>
                        <div className="mt-1 font-mono text-slate-100">v{file.report.swfVersion}</div>
                      </div>
                    </div>

                    <div>
                      <div className="text-xs font-medium text-slate-400 mb-1.5">Parser Details</div>
                      <pre className="rounded-xl bg-slate-950 border border-slate-800 p-3.5 text-xs font-mono text-slate-200 overflow-x-auto">
                        {JSON.stringify(file.report.details, null, 2)}
                      </pre>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-slate-400">Autopsy report not yet generated.</p>
                )}

                {file.job && (
                  <div className="pt-3 border-t border-slate-800 text-xs text-slate-400 space-y-1">
                    <div>
                      <span className="text-slate-500">Worker State:</span>{' '}
                      <span className="font-mono text-slate-200">{file.job.state}</span> (Attempts:{' '}
                      {file.job.attempts})
                    </div>
                    {file.job.lastError && (
                      <div className="text-rose-300">Last Error: {file.job.lastError}</div>
                    )}
                  </div>
                )}
              </section>
            </div>
          </>
        )}
      </div>
    </Layout>
  );
}

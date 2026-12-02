import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { listMyFiles, uploadSwfFile } from '../lib/apiClient';
import type { UploadResponse } from '../types/api';

export function UploadPage() {
  const queryClient = useQueryClient();
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [year, setYear] = useState('');
  const [source, setSource] = useState('');
  const [license, setLicense] = useState('CC0-1.0');
  const [file, setFile] = useState<File | null>(null);
  const [lastUpload, setLastUpload] = useState<UploadResponse | null>(null);
  const [sessionTick, setSessionTick] = useState(0);

  const myFilesQuery = useQuery({
    queryKey: ['my-files', sessionTick],
    queryFn: () => listMyFiles(),
  });

  const uploadMutation = useMutation({
    mutationFn: async () => {
      if (!file) {
        throw new Error('Please choose a .swf file before submitting.');
      }
      const fd = new FormData();
      fd.append('title', title.trim());
      if (author.trim()) fd.append('author', author.trim());
      if (year.trim()) fd.append('year', year.trim());
      fd.append('source', source.trim());
      fd.append('license', license.trim());
      fd.append('file', file);
      return uploadSwfFile(fd);
    },
    onSuccess: (res) => {
      setLastUpload(res.data);
      setTitle('');
      setAuthor('');
      setYear('');
      setSource('');
      setFile(null);
      void queryClient.invalidateQueries({ queryKey: ['my-files'] });
    },
  });
  const myFileItems: MyFileDto[] = Array.isArray(myFilesQuery.data?.data)
    ? myFilesQuery.data.data
    : Array.isArray((myFilesQuery.data as { data?: unknown[] } | undefined)?.data)
      ? (myFilesQuery.data as { data: unknown[] }).data
      : [];

  const usedDemo = myFilesQuery.data?.usedDemo ?? uploadMutation.data?.usedDemo ?? false;

  return (
    <Layout usedDemo={usedDemo} onSessionChange={() => setSessionTick((n) => n + 1)}>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="lg:col-span-2 rounded-2xl border border-slate-800 bg-slate-900/70 p-6 space-y-5">
          <div>
            <h1 className="text-2xl font-bold text-white">Upload SWF Artifact</h1>
            <p className="mt-1 text-sm text-slate-400">
              Submit an SWF file for SHA-256 deduplication, background autopsy analysis, and curator review.
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              setLastUpload(null);
              uploadMutation.mutate();
            }}
            className="space-y-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Title <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Vector Pendulum"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Author (Optional)</label>
                <input
                  type="text"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="Creator or studio name"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Year (Optional)</label>
                <input
                  type="number"
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  placeholder="e.g. 2007"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  License <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={license}
                  onChange={(e) => setLicense(e.target.value)}
                  placeholder="e.g. CC0-1.0, CC-BY-4.0, MIT"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-slate-100"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Source / Provenance <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                required
                value={source}
                onChange={(e) => setSource(e.target.value)}
                placeholder="Where this SWF came from and redistribution rights"
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-slate-100"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                SWF File (.swf) <span className="text-rose-400">*</span>
              </label>
              <input
                type="file"
                accept=".swf,application/x-shockwave-flash"
                required
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                className="block w-full text-xs text-slate-300 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-slate-800 file:text-amber-300 hover:file:bg-slate-700"
              />
            </div>

            {uploadMutation.isError && (
              <div className="rounded-xl border border-rose-800 bg-rose-950/70 p-3.5 text-xs text-rose-200">
                {uploadMutation.error instanceof Error ? uploadMutation.error.message : 'Upload failed.'}
              </div>
            )}

            {lastUpload && (
              <div className="rounded-xl border border-emerald-700/60 bg-emerald-950/40 p-4 text-xs text-emerald-200 space-y-1">
                <div className="font-semibold text-sm">
                  {lastUpload.duplicate
                    ? 'Duplicate SHA-256 Detected — Existing Record Returned'
                    : 'Upload Queued for Autopsy'}
                </div>
                <div>
                  ID: <span className="font-mono">{lastUpload.id}</span> • Status:{' '}
                  <span className="font-semibold">{lastUpload.status}</span> • Job:{' '}
                  <span className="font-mono">{lastUpload.state ?? 'N/A'}</span>
                </div>
                <div className="pt-1">
                  <Link to={`/files/${lastUpload.id}`} className="underline text-amber-300">
                    Open Autopsy View -&gt;
                  </Link>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={uploadMutation.isPending}
              className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-amber-400 text-slate-950 hover:bg-amber-300 disabled:opacity-50 cursor-pointer"
            >
              {uploadMutation.isPending ? 'Uploading...' : 'Submit SWF'}
            </button>
          </form>
        </section>

        <aside className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 space-y-4">
          <h2 className="text-lg font-semibold text-white">My Recent Uploads</h2>
          {myFilesQuery.isLoading && <p className="text-xs text-slate-400">Loading your submissions...</p>}
          {myFilesQuery.data && myFileItems.length === 0 && (
            <p className="text-xs text-slate-400">No uploads yet in this session.</p>
          )}
          <div className="space-y-3">
            {myFileItems.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-slate-800 bg-slate-950/80 p-3.5 text-xs space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <Link to={`/files/${item.id}`} className="font-semibold text-white hover:text-amber-300">
                    {item.title}
                  </Link>
                  <span className="px-2 py-0.5 rounded-full bg-slate-800 text-slate-200 border border-slate-700">
                    {item.status}
                  </span>
                </div>
                <div className="text-slate-400">
                  Job: <span className="font-mono text-slate-200">{item.state ?? 'None'}</span>
                  {item.verdict ? ` • Verdict: ${item.verdict}` : ''}
                </div>
                {item.lastError && <div className="text-rose-300">Error: {item.lastError}</div>}
              </div>
            ))}
          </div>
        </aside>
      </div>
    </Layout>
  );
}


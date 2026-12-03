import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { approveReviewFile, listPendingReview, rejectReviewFile } from '../lib/apiClient';

export function ReviewPage() {
  const queryClient = useQueryClient();
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<string | null>(null);
  const [sessionTick, setSessionTick] = useState(0);

  const pendingQuery = useQuery({
    queryKey: ['review-pending', sessionTick],
    queryFn: () => listPendingReview(),
  });

  const pendingItems = Array.isArray(pendingQuery.data?.data) ? pendingQuery.data.data : [];

  const refreshQueueAndGallery = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['review-pending'] }),
      queryClient.invalidateQueries({ queryKey: ['files'] }),
    ]);
  };

  const approveMutation = useMutation({
    mutationFn: ({ id, note }: { id: string; note?: string }) => approveReviewFile(id, note),
    onSuccess: async (_, vars) => {
      setFeedback(`Approved item ${vars.id}.`);
      setNotes((prev) => {
        const next = { ...prev };
        delete next[vars.id];
        return next;
      });
      await refreshQueueAndGallery();
    },
  });

  const rejectMutation = useMutation({
    mutationFn: ({ id, note }: { id: string; note: string }) => rejectReviewFile(id, note),
    onSuccess: async (_, vars) => {
      setFeedback(`Rejected item ${vars.id}.`);
      setNotes((prev) => {
        const next = { ...prev };
        delete next[vars.id];
        return next;
      });
      await refreshQueueAndGallery();
    },
  });

  const usedDemo = pendingQuery.data?.usedDemo ?? false;
  const activeError = approveMutation.error ?? rejectMutation.error ?? pendingQuery.error;

  return (
    <Layout usedDemo={usedDemo} onSessionChange={() => setSessionTick((n) => n + 1)}>
      <div className="space-y-6">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
          <h1 className="text-2xl font-bold text-white">Curator Review Queue</h1>
          <p className="mt-1 text-sm text-slate-400">
            Inspect pending SWF submissions, autopsy verdicts, and provenance before approving or rejecting with a note.
          </p>
        </div>

        {feedback && (
          <div className="rounded-xl border border-emerald-700/60 bg-emerald-950/50 px-4 py-3 text-xs text-emerald-200">
            {feedback}
          </div>
        )}

        {activeError && (
          <div className="rounded-xl border border-rose-800 bg-rose-950/70 px-4 py-3 text-xs text-rose-200">
            {activeError instanceof Error ? activeError.message : 'Review action failed.'}
          </div>
        )}

        {pendingQuery.isLoading && (
          <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-8 text-center text-sm text-slate-400">
            Loading pending review queue...
          </div>
        )}

        {pendingQuery.data && pendingItems.length === 0 && (
          <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-8 text-center text-sm text-slate-400">
            No pending items awaiting curator review.
          </div>
        )}

        <div className="space-y-4">
          {pendingItems.map((item: any) => {
            const noteValue = notes[item.id] ?? '';
            const busy = approveMutation.isPending || rejectMutation.isPending;

            return (
              <article
                key={item.id}
                className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 space-y-4"
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                  <div>
                    <Link
                      to={`/files/${item.id}`}
                      className="text-lg font-semibold text-white hover:text-amber-300"
                    >
                      {item.title}
                    </Link>
                    <div className="mt-1 text-xs text-slate-400">
                      Author: {item.author || 'Unknown'} {item.year ? `(${item.year})` : ''} • License:{' '}
                      {item.license} • Source: {item.source}
                    </div>
                    <div className="mt-1 text-xs text-slate-500">
                      Uploader: {item.ownerEmail || 'N/A'} • Job: {item.state ?? 'None'} • Verdict:{' '}
                      <span className="text-amber-300">{item.verdict ?? 'Pending'}</span> (
                      {item.actionScript ?? 'AS: ?'})
                    </div>
                  </div>
                  <Link
                    to={`/files/${item.id}`}
                    className="text-xs px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200 self-start"
                  >
                    Inspect Autopsy
                  </Link>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2 border-t border-slate-800/80">
                  <input
                    type="text"
                    value={noteValue}
                    onChange={(e) => setNotes((prev) => ({ ...prev, [item.id]: e.target.value }))}
                    placeholder="Curator note (required to reject, optional for approve)"
                    aria-label={`Review note for ${item.title}`}
                    className="flex-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-100"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        approveMutation.mutate({ id: item.id, note: noteValue.trim() || undefined })
                      }
                      className="px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-500 text-slate-950 hover:bg-emerald-400 disabled:opacity-50 cursor-pointer"
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      disabled={busy || noteValue.trim().length === 0}
                      onClick={() => rejectMutation.mutate({ id: item.id, note: noteValue.trim() })}
                      className="px-4 py-2 rounded-xl text-xs font-semibold bg-rose-500 text-white hover:bg-rose-400 disabled:opacity-40 cursor-pointer"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </Layout>
  );
}

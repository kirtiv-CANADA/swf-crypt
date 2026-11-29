import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Layout } from '../components/Layout';
import { listAdminAudit, listAdminUsers, setAdminUserRole } from '../lib/apiClient';
import type { UserRole } from '../types/api';

const ROLES: UserRole[] = ['Member', 'Curator', 'Admin'];

export function AdminPage() {
  const queryClient = useQueryClient();
  const [auditPage, setAuditPage] = useState(1);
  const [sessionTick, setSessionTick] = useState(0);
  const auditPageSize = 15;

  const usersQuery = useQuery({
    queryKey: ['admin-users', sessionTick],
    queryFn: () => listAdminUsers(),
  });

  const auditQuery = useQuery({
    queryKey: ['admin-audit', auditPage, auditPageSize, sessionTick],
    queryFn: () => listAdminAudit(auditPage, auditPageSize),
  });

  const roleMutation = useMutation({
    mutationFn: ({ userId, role }: { userId: string; role: UserRole }) => setAdminUserRole(userId, role),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      void queryClient.invalidateQueries({ queryKey: ['admin-audit'] });
    },
  });

  const usedDemo = (usersQuery.data?.usedDemo ?? false) || (auditQuery.data?.usedDemo ?? false);
  const usersList = Array.isArray(usersQuery.data?.data) ? usersQuery.data.data : [];
  const auditData = auditQuery.data?.data;
  const auditItems = Array.isArray(auditData?.items) ? auditData.items : [];
  const totalAuditPages =
    auditData && typeof auditData.total === 'number' && typeof auditData.pageSize === 'number' && auditData.pageSize > 0
      ? Math.max(1, Math.ceil(auditData.total / auditData.pageSize))
      : 1;

  return (
    <Layout usedDemo={usedDemo} onSessionChange={() => setSessionTick((n) => n + 1)}>
      <div className="space-y-6">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
          <h1 className="text-2xl font-bold text-white">Administration & Audit Log</h1>
          <p className="mt-1 text-sm text-slate-400">
            Manage account roles (`Member`, `Curator`, `Admin`) and review immutable audit trail entries.
          </p>
        </div>

        {(usersQuery.error || auditQuery.error || roleMutation.error) && (
          <div className="rounded-xl border border-rose-800 bg-rose-950/70 p-4 text-xs text-rose-200">
            {(
              (roleMutation.error ?? usersQuery.error ?? auditQuery.error) as Error
            ).message}
          </div>
        )}

        <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 space-y-4">
          <h2 className="text-lg font-semibold text-white">Users & Roles</h2>
          {usersQuery.isLoading ? (
            <p className="text-xs text-slate-400">Loading users...</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="py-2.5 pr-4">Email</th>
                    <th className="py-2.5 pr-4">User ID</th>
                    <th className="py-2.5 pr-4">Current Role</th>
                    <th className="py-2.5">Assign Role</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {usersList.map((u) => (
                    <tr key={u.id}>
                      <td className="py-3 pr-4 text-slate-100 font-medium">{u.email ?? '(no email)'}</td>
                      <td className="py-3 pr-4 font-mono text-slate-400">{u.id}</td>
                      <td className="py-3 pr-4">
                        <span className="px-2.5 py-0.5 rounded-full bg-slate-800 border border-slate-700 text-amber-300">
                          {u.role}
                        </span>
                      </td>
                      <td className="py-3">
                        <select
                          value={ROLES.includes(u.role as UserRole) ? (u.role as UserRole) : 'Member'}
                          disabled={roleMutation.isPending}
                          aria-label={`Role for ${u.email ?? u.id}`}
                          onChange={(e) =>
                            roleMutation.mutate({ userId: u.id, role: e.target.value as UserRole })
                          }
                          className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-700 text-slate-100"
                        >
                          {ROLES.map((r) => (
                            <option key={r} value={r}>
                              {r}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 space-y-4">
          <h2 className="text-lg font-semibold text-white">Audit Trail</h2>
          {auditQuery.isLoading ? (
            <p className="text-xs text-slate-400">Loading audit log...</p>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400">
                      <th className="py-2.5 pr-4">Timestamp</th>
                      <th className="py-2.5 pr-4">Actor</th>
                      <th className="py-2.5 pr-4">Action</th>
                      <th className="py-2.5 pr-4">Target</th>
                      <th className="py-2.5">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {auditItems.map((entry) => (
                      <tr key={entry.id}>
                        <td className="py-3 pr-4 font-mono text-slate-400 whitespace-nowrap">
                          {new Date(entry.createdAt).toLocaleString()}
                        </td>
                        <td className="py-3 pr-4 text-slate-200">{entry.userEmail ?? 'System'}</td>
                        <td className="py-3 pr-4 font-mono text-amber-300">{entry.action}</td>
                        <td className="py-3 pr-4 font-mono text-slate-300">
                          {entry.entityType}:{entry.entityId}
                        </td>
                        <td className="py-3 text-slate-400">{entry.details ?? '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {auditData && (
                <div className="flex items-center justify-between pt-2 text-xs text-slate-400">
                  <span>
                    Page {auditData.page ?? auditPage} of {totalAuditPages} ({auditData.total ?? auditItems.length} entries)
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={auditPage <= 1}
                      onClick={() => setAuditPage((p) => Math.max(1, p - 1))}
                      className="px-3 py-1 rounded-lg border border-slate-700 bg-slate-950 text-slate-200 disabled:opacity-40 cursor-pointer"
                    >
                      Previous
                    </button>
                    <button
                      type="button"
                      disabled={auditPage >= totalAuditPages}
                      onClick={() => setAuditPage((p) => Math.min(totalAuditPages, p + 1))}
                      className="px-3 py-1 rounded-lg border border-slate-700 bg-slate-950 text-slate-200 disabled:opacity-40 cursor-pointer"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </Layout>
  );
}
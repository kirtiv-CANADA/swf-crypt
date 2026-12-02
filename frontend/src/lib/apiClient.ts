import {
  DEMO_AUDIT,
  DEMO_MY_FILES,
  DEMO_PENDING,
  DEMO_USERS,
  applyDemoRoleChange,
  getDemoFileDetail,
  queryDemoFiles,
} from '../demo/catalog';
import type {
  AuditLogDto,
  FileDetailDto,
  FileSummaryDto,
  MyFileDto,
  PagedResult,
  PendingFileDto,
  ProblemDetailsDto,
  UploadResponse,
  UserDto,
  UserRole,
} from '../types/api';

const TOKEN_STORAGE_KEY = 'swfcrypt_bearer_token';
const DEMO_MODE_KEY = 'swfcrypt_force_demo';
const RAW_API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? '';
const API_BASE_URL = RAW_API_BASE_URL.trim().replace(/\/+$/, '');

export function apiUrl(path: string): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return API_BASE_URL ? `${API_BASE_URL}${normalizedPath}` : normalizedPath;
}

export class ApiError extends Error {
  status: number;
  problem?: ProblemDetailsDto;
  isDemoFallback: boolean;

  constructor(message: string, status: number, problem?: ProblemDetailsDto, isDemoFallback = false) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.problem = problem;
    this.isDemoFallback = isDemoFallback;
  }
}

export function getAuthToken(): string | null {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setAuthToken(token: string | null): void {
  if (token && token.trim().length > 0) {
    localStorage.setItem(TOKEN_STORAGE_KEY, token.trim());
  } else {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

export function isForceDemoMode(): boolean {
  return localStorage.getItem(DEMO_MODE_KEY) === '1';
}

export function setForceDemoMode(enabled: boolean): void {
  if (enabled) {
    localStorage.setItem(DEMO_MODE_KEY, '1');
  } else {
    localStorage.removeItem(DEMO_MODE_KEY);
  }
}

function buildHeaders(extra?: HeadersInit, includeJson = false): Headers {
  const headers = new Headers(extra);
  const token = getAuthToken();
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  if (includeJson && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  return headers;
}

async function requestJson<T>(
  path: string,
  init: RequestInit | undefined,
  demoFallback: () => T
): Promise<{ data: T; usedDemo: boolean }> {
  if (isForceDemoMode()) {
    return { data: demoFallback(), usedDemo: true };
  }

  try {
    const res = await fetch(apiUrl(path), {
      ...init,
      headers: buildHeaders(init?.headers, Boolean(init?.body && !(init.body instanceof FormData))),
    });

    if (res.status >= 500 || res.status === 502 || res.status === 503 || res.status === 504) {
      return { data: demoFallback(), usedDemo: true };
    }

    const text = await res.text();
    const parsed = text ? (JSON.parse(text) as unknown) : null;

    if (!res.ok) {
      const problem =
        parsed && typeof parsed === 'object' ? (parsed as ProblemDetailsDto) : undefined;
      throw new ApiError(
        problem?.detail || problem?.title || `Request failed with status ${res.status}`,
        res.status,
        problem,
        false
      );
    }

    return { data: parsed as T, usedDemo: false };
  } catch (err) {
    if (err instanceof ApiError) {
      throw err;
    }
    return { data: demoFallback(), usedDemo: true };
  }
}

export async function loginWithPassword(email: string, password: string): Promise<{ accessToken: string; usedDemo: boolean }> {
  const res = await fetch(apiUrl('/api/auth/login'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  }).catch(() => null);

  if (!res || res.status >= 500) {
    const demoToken = `demo:${email}`;
    setAuthToken(demoToken);
    setForceDemoMode(true);
    return { accessToken: demoToken, usedDemo: true };
  }

  const body = (await res.json().catch(() => null)) as
    | { accessToken?: string; detail?: string; title?: string }
    | null;

  if (!res.ok || !body?.accessToken) {
    throw new ApiError(body?.detail || body?.title || 'Login failed', res.status);
  }

  setAuthToken(body.accessToken);
  return { accessToken: body.accessToken, usedDemo: false };
}

export function listFiles(params: {
  page?: number;
  pageSize?: number;
  q?: string;
  actionScript?: string;
  verdict?: string;
  year?: number;
}): Promise<{ data: PagedResult<FileSummaryDto>; usedDemo: boolean }> {
  const qs = new URLSearchParams();
  if (params.page) qs.set('page', String(params.page));
  if (params.pageSize) qs.set('pageSize', String(params.pageSize));
  if (params.q) qs.set('q', params.q);
  if (params.actionScript) qs.set('actionScript', params.actionScript);
  if (params.verdict) qs.set('verdict', params.verdict);
  if (typeof params.year === 'number' && !Number.isNaN(params.year)) {
    qs.set('year', String(params.year));
  }
  const query = qs.toString();
  return requestJson<PagedResult<FileSummaryDto>>(
    `/api/files${query ? `?${query}` : ''}`,
    { method: 'GET' },
    () => queryDemoFiles(params)
  );
}

export function getFileDetail(id: string): Promise<{ data: FileDetailDto; usedDemo: boolean }> {
  return requestJson<FileDetailDto>(
    `/api/files/${encodeURIComponent(id)}`,
    { method: 'GET' },
    () => {
      const fallback = getDemoFileDetail(id);
      if (!fallback) {
        throw new ApiError('File not found in static demo catalog', 404, undefined, true);
      }
      return fallback;
    }
  );
}

export function getFileContentUrl(id: string): string {
  return apiUrl(`/api/files/${encodeURIComponent(id)}/content`);
}

export function listMyFiles(): Promise<{ data: MyFileDto[]; usedDemo: boolean }> {
  return requestJson<MyFileDto[]>(
    '/api/me/files',
    { method: 'GET' },
    () => DEMO_MY_FILES
  );
}

export async function uploadSwfFile(formData: FormData): Promise<{ data: UploadResponse; usedDemo: boolean }> {
  if (isForceDemoMode()) {
    return {
      data: {
        id: '22222222-2222-2222-2222-222222222299',
        status: 'Pending',
        state: 'Queued',
        duplicate: false,
      },
      usedDemo: true,
    };
  }

  try {
    const res = await fetch(apiUrl('/api/files'), {
      method: 'POST',
      headers: buildHeaders(undefined, false),
      body: formData,
    });

    if (res.status >= 500) {
      return {
        data: {
          id: '22222222-2222-2222-2222-222222222299',
          status: 'Pending',
          state: 'Queued',
          duplicate: false,
        },
        usedDemo: true,
      };
    }

    const data = (await res.json().catch(() => null)) as (Partial<UploadResponse> & ProblemDetailsDto) | null;
    if (!res.ok) {
      throw new ApiError(data?.detail || data?.title || 'Upload failed', res.status, data ?? undefined, false);
    }

    return { data: data as UploadResponse, usedDemo: false };
  } catch (err) {
    if (err instanceof ApiError) throw err;
    return {
      data: {
        id: '22222222-2222-2222-2222-222222222299',
        status: 'Pending',
        state: 'Queued',
        duplicate: false,
      },
      usedDemo: true,
    };
  }
}

export function listPendingReview(): Promise<{ data: PendingFileDto[]; usedDemo: boolean }> {
  return requestJson<PendingFileDto[]>(
    '/api/review/pending',
    { method: 'GET' },
    () => DEMO_PENDING
  );
}

export function approveReviewFile(id: string, note?: string): Promise<{ data: unknown; usedDemo: boolean }> {
  return requestJson<unknown>(
    `/api/review/${encodeURIComponent(id)}/approve`,
    {
      method: 'POST',
      body: JSON.stringify({ note: note ?? null }),
    },
    () => ({ ok: true, id, status: 'Approved', demo: true })
  );
}

export function rejectReviewFile(id: string, note: string): Promise<{ data: unknown; usedDemo: boolean }> {
  return requestJson<unknown>(
    `/api/review/${encodeURIComponent(id)}/reject`,
    {
      method: 'POST',
      body: JSON.stringify({ note }),
    },
    () => ({ ok: true, id, status: 'Rejected', note, demo: true })
  );
}

export function listAdminUsers(): Promise<{ data: UserDto[]; usedDemo: boolean }> {
  return requestJson<UserDto[]>(
    '/api/admin/users',
    { method: 'GET' },
    () => DEMO_USERS
  );
}

export function setAdminUserRole(userId: string, role: UserRole): Promise<{ data: UserDto[]; usedDemo: boolean }> {
  return requestJson<UserDto[]>(
    `/api/admin/users/${encodeURIComponent(userId)}/role`,
    {
      method: 'PUT',
      body: JSON.stringify({ role }),
    },
    () => applyDemoRoleChange(userId, role)
  );
}

export function listAdminAudit(page = 1, pageSize = 20): Promise<{ data: PagedResult<AuditLogDto>; usedDemo: boolean }> {
  const qs = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
  return requestJson<PagedResult<AuditLogDto>>(
    `/api/admin/audit?${qs.toString()}`,
    { method: 'GET' },
    () => ({
      items: DEMO_AUDIT,
      page,
      pageSize,
      total: DEMO_AUDIT.length,
    })
  );
}

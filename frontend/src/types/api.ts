export type ReviewStatus = 'Pending' | 'Approved' | 'Rejected';

export type JobState = 'Queued' | 'Running' | 'Succeeded' | 'Failed';

export type CompatibilityVerdict = 'Resurrected' | 'Haunted' | 'BeyondRepair';

export type UserRole = 'Member' | 'Curator' | 'Admin';

export interface PagedResult<T> {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
}

export interface FileSummaryDto {
  id: string;
  title: string;
  author: string | null;
  year: number | null;
  license: string;
  source: string;
  createdAt: string;
  actionScript: string | null;
  verdict: CompatibilityVerdict | null;
}

export interface JobDto {
  state: JobState;
  attempts: number;
  lastError: string | null;
  startedAt: string | null;
  finishedAt: string | null;
}

export interface ReportDto {
  actionScript: string;
  swfVersion: number;
  verdict: CompatibilityVerdict;
  details: Record<string, unknown>;
}

export interface FileDetailDto {
  id: string;
  title: string;
  author: string | null;
  year: number | null;
  license: string;
  source: string;
  sizeBytes: number;
  sha256: string;
  status: ReviewStatus;
  createdAt: string;
  job: JobDto | null;
  report: ReportDto | null;
}

export interface MyFileDto {
  id: string;
  title: string;
  status: ReviewStatus;
  state: JobState | null;
  attempts: number | null;
  lastError: string | null;
  actionScript: string | null;
  verdict: CompatibilityVerdict | null;
  createdAt: string;
}

export interface PendingFileDto {
  id: string;
  title: string;
  author: string | null;
  year: number | null;
  source: string;
  license: string;
  ownerEmail: string | null;
  createdAt: string;
  state: JobState | null;
  attempts: number | null;
  lastError: string | null;
  actionScript: string | null;
  verdict: CompatibilityVerdict | null;
}

export interface UploadResponse {
  id: string;
  status: ReviewStatus;
  state: JobState | null;
  duplicate: boolean;
}

export interface ReviewRequest {
  note?: string | null;
}

export interface SetRoleRequest {
  role: UserRole;
}

export interface UserDto {
  id: string;
  email: string | null;
  role: string;
}

export interface AuditLogDto {
  id: string;
  userId: string | null;
  userEmail: string | null;
  action: string;
  entityType: string;
  entityId: string;
  createdAt: string;
  details: string | null;
}

export interface ProblemDetailsDto {
  type?: string;
  title?: string;
  status?: number;
  detail?: string;
  errors?: Record<string, string[]>;
}

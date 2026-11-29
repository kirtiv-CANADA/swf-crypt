import type {
  AuditLogDto,
  FileDetailDto,
  FileSummaryDto,
  MyFileDto,
  PagedResult,
  PendingFileDto,
  UserDto,
  UserRole,
} from '../types/api';

export interface DemoFixture {
  detail: FileDetailDto;
  contentUrl: string | null;
}

export const DEMO_FILES: DemoFixture[] = [
  {
    detail: {
      id: '11111111-1111-1111-1111-111111111101',
      title: 'Vector Pendulum Study',
      author: 'Archive Contributor',
      year: 2006,
      license: 'CC0-1.0',
      source: 'SWF Crypt Curated Sample',
      sizeBytes: 18432,
      sha256: 'a1b2c3d4e5f60718293a4b5c6d7e8f90a1b2c3d4e5f60718293a4b5c6d7e8f90',
      status: 'Approved',
      createdAt: '2026-11-10T10:15:00Z',
      job: {
        state: 'Succeeded',
        attempts: 1,
        lastError: null,
        startedAt: '2026-11-10T10:15:01Z',
        finishedAt: '2026-11-10T10:15:02Z',
      },
      report: {
        actionScript: 'AS2',
        swfVersion: 8,
        verdict: 'Resurrected',
        details: {
          compression: 'CWS',
          frameCount: 120,
          frameRate: 30,
          stageSize: '800x600',
          externalCalls: [],
          mediaPolicy: 'Local stage assets only',
        },
      },
    },
    contentUrl: null,
  },
  {
    detail: {
      id: '11111111-1111-1111-1111-111111111102',
      title: 'Legacy Socket Ticker',
      author: 'Studio Relic',
      year: 2011,
      license: 'CC-BY-4.0',
      source: 'Public Preservation Drop',
      sizeBytes: 54272,
      sha256: 'b2c3d4e5f60718293a4b5c6d7e8f90a1b2c3d4e5f60718293a4b5c6d7e8f90a1',
      status: 'Approved',
      createdAt: '2026-11-12T14:20:00Z',
      job: {
        state: 'Succeeded',
        attempts: 1,
        lastError: null,
        startedAt: '2026-11-12T14:20:01Z',
        finishedAt: '2026-11-12T14:20:03Z',
      },
      report: {
        actionScript: 'AS3',
        swfVersion: 11,
        verdict: 'Haunted',
        details: {
          compression: 'CWS',
          frameCount: 480,
          frameRate: 24,
          stageSize: '1024x768',
          externalCalls: ['flash.net.XMLSocket', 'ExternalInterface.call'],
          notes: 'Renders visual frames, but live socket host is offline.',
        },
      },
    },
    contentUrl: null,
  },
  {
    detail: {
      id: '11111111-1111-1111-1111-111111111103',
      title: 'Alchemy Native Bridge Demo',
      author: 'Unknown',
      year: 2013,
      license: 'CC-BY-SA-4.0',
      source: 'Archival Test Corpus',
      sizeBytes: 129024,
      sha256: 'c3d4e5f60718293a4b5c6d7e8f90a1b2c3d4e5f60718293a4b5c6d7e8f90a1b2',
      status: 'Approved',
      createdAt: '2026-11-15T09:00:00Z',
      job: {
        state: 'Succeeded',
        attempts: 1,
        lastError: null,
        startedAt: '2026-11-15T09:00:01Z',
        finishedAt: '2026-11-15T09:00:04Z',
      },
      report: {
        actionScript: 'AS3',
        swfVersion: 19,
        verdict: 'BeyondRepair',
        details: {
          compression: 'ZWS',
          frameCount: 1,
          frameRate: 60,
          stageSize: '640x480',
          unsupportedFeatures: ['FlasCC / Alchemy C-runtime memory block'],
        },
      },
    },
    contentUrl: null,
  },
];

export const DEMO_PENDING: PendingFileDto[] = [
  {
    id: '22222222-2222-2222-2222-222222222201',
    title: 'Neon Maze Prototype',
    author: 'Kirti Vaish',
    year: 2009,
    source: 'Self-authored archive test',
    license: 'MIT',
    ownerEmail: 'member@swfcrypt.demo',
    createdAt: '2026-11-20T11:30:00Z',
    state: 'Succeeded',
    attempts: 1,
    lastError: null,
    actionScript: 'AS2',
    verdict: 'Resurrected',
  },
];

export const DEMO_MY_FILES: MyFileDto[] = [
  {
    id: '22222222-2222-2222-2222-222222222201',
    title: 'Neon Maze Prototype',
    status: 'Pending',
    state: 'Succeeded',
    attempts: 1,
    lastError: null,
    actionScript: 'AS2',
    verdict: 'Resurrected',
    createdAt: '2026-11-20T11:30:00Z',
  },
];

export const DEMO_USERS: UserDto[] = [
  { id: '33333333-3333-3333-3333-333333333301', email: 'admin@swfcrypt.demo', role: 'Admin' },
  { id: '33333333-3333-3333-3333-333333333302', email: 'curator@swfcrypt.demo', role: 'Curator' },
  { id: '33333333-3333-3333-3333-333333333303', email: 'member@swfcrypt.demo', role: 'Member' },
];

export const DEMO_AUDIT: AuditLogDto[] = [
  {
    id: '44444444-4444-4444-4444-444444444401',
    userId: '33333333-3333-3333-3333-333333333303',
    userEmail: 'member@swfcrypt.demo',
    action: 'file.upload',
    entityType: 'SwfFile',
    entityId: '22222222-2222-2222-2222-222222222201',
    createdAt: '2026-11-20T11:30:00Z',
    details: 'Uploaded Neon Maze Prototype',
  },
  {
    id: '44444444-4444-4444-4444-444444444402',
    userId: '33333333-3333-3333-3333-333333333302',
    userEmail: 'curator@swfcrypt.demo',
    action: 'review.approve',
    entityType: 'SwfFile',
    entityId: '11111111-1111-1111-1111-111111111101',
    createdAt: '2026-11-10T10:20:00Z',
    details: 'Verified local stage rendering in Ruffle',
  },
];

export function queryDemoFiles(params: {
  page?: number;
  pageSize?: number;
  q?: string;
  actionScript?: string;
  verdict?: string;
  year?: number;
}): PagedResult<FileSummaryDto> {
  const page = Math.max(1, params.page ?? 1);
  const pageSize = Math.min(50, Math.max(1, params.pageSize ?? 12));
  const q = params.q?.trim().toLowerCase() ?? '';
  const actionScript = params.actionScript?.trim() ?? '';
  const verdict = params.verdict?.trim() ?? '';
  const year = params.year;

  const filtered = DEMO_FILES.map((f) => f.detail)
    .filter((d) => d.status === 'Approved')
    .filter((d) => {
      if (q) {
        const hay = `${d.title} ${d.author ?? ''} ${d.source} ${d.license}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (actionScript && d.report?.actionScript !== actionScript) return false;
      if (verdict && d.report?.verdict !== verdict) return false;
      if (typeof year === 'number' && !Number.isNaN(year) && d.year !== year) return false;
      return true;
    })
    .map<FileSummaryDto>((d) => ({
      id: d.id,
      title: d.title,
      author: d.author,
      year: d.year,
      license: d.license,
      source: d.source,
      createdAt: d.createdAt,
      actionScript: d.report?.actionScript ?? null,
      verdict: d.report?.verdict ?? null,
    }));

  const total = filtered.length;
  const start = (page - 1) * pageSize;
  const items = filtered.slice(start, start + pageSize);
  return { items, page, pageSize, total };
}

export function getDemoFileDetail(id: string): FileDetailDto | null {
  const found = DEMO_FILES.find((f) => f.detail.id === id);
  return found ? found.detail : null;
}

export function applyDemoRoleChange(userId: string, role: UserRole): UserDto[] {
  return DEMO_USERS.map((u) => (u.id === userId ? { ...u, role } : u));
}

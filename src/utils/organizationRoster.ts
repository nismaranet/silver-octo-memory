export interface TeamMember {
  id?: string;
  name: string;
  role: string;
  image: string;
  division?: string | null;
  tier?: string | null;
  appointedAt?: string | null;
  order?: number;
}

export type StaffRosterSource = 'api' | 'r2' | 'fallback';

export interface PublicStaffRosterResult {
  directors: TeamMember[];
  staff: TeamMember[];
  updatedAt: string | null;
  source: StaffRosterSource;
}

export const LOGISTICS_API_BASE = (
  import.meta.env.PUBLIC_LOGISTICS_API_URL || 'https://transport.nismara.web.id'
).replace(/\/+$/, '');

export const R2_ROSTER_URL =
  import.meta.env.PUBLIC_STAFF_ROSTER_R2_URL ||
  'https://images.nismara.my.id/web/staff/roster.json';

export const DEFAULT_DIRECTORS: TeamMember[] = [
  {
    name: 'MzIchan',
    role: 'President Director of Nismara',
    division: 'Nismara Group',
    image: 'https://images.nismara.my.id/web/staff/directors/Mzichan.webp',
  },
  {
    name: 'Sury0',
    role: 'Chief Executive Officer of Nismara World',
    division: 'Nismara World',
    image: 'https://images.nismara.my.id/web/staff/directors/5uryo.webp',
  },
  {
    name: 'Lemper',
    role: 'Chief Technology Officer of Nismara',
    division: 'Nismara Group',
    image: 'https://images.nismara.my.id/web/staff/directors/Lemper.webp',
  },
  {
    name: 'Upie',
    role: 'Chief Operating Officer of Nismara',
    division: 'Nismara Group',
    image: 'https://images.nismara.my.id/web/staff/directors/Upie.jpg',
  },
];

export const DEFAULT_STAFF: TeamMember[] = [
  {
    name: 'Frankenstein',
    role: 'General Manager Nismara Transport',
    division: 'Nismara Transport',
    image: 'https://images.nismara.my.id/web/staff/transport/Varell_Himawan.png',
  },
  {
    name: 'Ridho Hafiz',
    role: 'Deputy General Manager Nismara Transport',
    division: 'Nismara Transport',
    image: 'https://images.nismara.my.id/web/staff/transport/Varell_Himawan.png',
  },
  {
    name: 'Pappoy',
    role: 'General Manager Racing',
    division: 'Nismara Racing',
    image: 'https://images.nismara.my.id/web/staff/transport/Pappoy.webp',
  },
  {
    name: 'LegenSegerr',
    role: 'Head of Storing Division Nismara Transport',
    division: 'Nismara Transport',
    image: 'https://images.nismara.my.id/web/staff/transport/LegenSegerr.png',
  },
  {
    name: 'Amato Masaki',
    role: 'Staff of Transport',
    division: 'Nismara Transport',
    image: 'https://images.nismara.my.id/web/staff/transport/AmatoMasaki.webp',
  },
  {
    name: 'Rains',
    role: 'Staff of Manager Transport',
    division: 'Nismara Transport',
    image: 'https://images.nismara.my.id/web/staff/transport/Rains.png',
  },
  {
    name: 'Misro',
    role: 'Staff of Nismara Transport',
    division: 'Nismara Transport',
    image: 'https://images.nismara.my.id/web/staff/transport/Misro.jpg',
  },
  {
    name: 'Ciminyaw',
    role: 'Staff of Nismara Transport',
    division: 'Nismara Transport',
    image: 'https://images.nismara.my.id/web/staff/transport/ciminyaw.jpg',
  },
  {
    name: 'Codename Zero',
    role: 'Staff of Nismara Transport',
    division: 'Nismara Transport',
    image: 'https://images.nismara.my.id/web/staff/transport/Codename_Zero.webp',
  },
  {
    name: 'Fachrezaa',
    role: 'Staff of Nismara Transport',
    division: 'Nismara Transport',
    image: 'https://images.nismara.my.id/web/staff/transport/fachrezaa.webp',
  },
];

function isValidRosterPayload(
  payload: unknown
): payload is { directors: TeamMember[]; staff: TeamMember[]; updatedAt?: string | null } {
  if (!payload || typeof payload !== 'object') return false;
  const p = payload as Record<string, unknown>;
  const hasDirectors = Array.isArray(p.directors) && p.directors.length > 0;
  const hasStaff = Array.isArray(p.staff) && p.staff.length > 0;
  return hasDirectors || hasStaff;
}

async function fetchJsonWithTimeout(
  url: string,
  timeoutMs: number,
  extraHeaders?: Record<string, string>
): Promise<{ ok: true; data: any } | { ok: false; reason: string }> {
  try {
    const res = await fetch(url, {
      cache: 'no-store',
      headers: {
        Accept: 'application/json',
        ...extraHeaders,
      },
      signal: AbortSignal.timeout(timeoutMs),
    });

    if (!res.ok) {
      return { ok: false, reason: `HTTP ${res.status}` };
    }

    const contentType = (res.headers.get('content-type') || '').toLowerCase();
    if (!contentType.includes('json')) {
      return { ok: false, reason: `Non-JSON content-type: ${contentType || 'unknown'}` };
    }

    const data = await res.json();
    if (!isValidRosterPayload(data)) {
      return { ok: false, reason: 'Empty or invalid roster payload' };
    }

    return { ok: true, data };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return { ok: false, reason: msg };
  }
}

export async function fetchPublicStaffRoster(): Promise<PublicStaffRosterResult> {
  // 1. Primary: API publik Nismara Transport
  const apiUrl = `${LOGISTICS_API_BASE}/api/public/staff`;
  const primary = await fetchJsonWithTimeout(apiUrl, 6000, {
    'User-Agent': 'Mozilla/5.0 (compatible; NismaraGroupWeb/1.0; +https://nismara.web.id)',
  });

  if (primary.ok) {
    const data = primary.data;
    return {
      directors:
        Array.isArray(data.directors) && data.directors.length > 0
          ? data.directors
          : DEFAULT_DIRECTORS,
      staff:
        Array.isArray(data.staff) && data.staff.length > 0
          ? data.staff
          : DEFAULT_STAFF,
      updatedAt:
        typeof data.updatedAt === 'string' && data.updatedAt.trim()
          ? data.updatedAt
          : null,
      source: 'api',
    };
  }

  console.warn(`[organizationRoster] Primary API gagal (${primary.reason}), mencoba mirror CDN R2...`);

  // 2. Backup: Mirror JSON di Cloudflare R2 (kebal dari blokir WAF origin)
  const mirror = await fetchJsonWithTimeout(R2_ROSTER_URL, 5000);
  if (mirror.ok) {
    const data = mirror.data;
    return {
      directors:
        Array.isArray(data.directors) && data.directors.length > 0
          ? data.directors
          : DEFAULT_DIRECTORS,
      staff:
        Array.isArray(data.staff) && data.staff.length > 0
          ? data.staff
          : DEFAULT_STAFF,
      updatedAt:
        typeof data.updatedAt === 'string' && data.updatedAt.trim()
          ? data.updatedAt
          : null,
      source: 'r2',
    };
  }

  console.warn(
    `[organizationRoster] Mirror R2 juga gagal (${mirror.reason}), memakai fallback default.`
  );

  // 3. Fallback terakhir
  return {
    directors: DEFAULT_DIRECTORS,
    staff: DEFAULT_STAFF,
    updatedAt: null,
    source: 'fallback',
  };
}

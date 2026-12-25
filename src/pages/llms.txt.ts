import type { APIRoute } from 'astro';
import {
  LOGISTICS_API_BASE,
  fetchPublicStaffRoster,
  type TeamMember,
} from '../utils/organizationRoster';

export const prerender = false;

const LLMS_HEADERS = {
  'Content-Type': 'text/plain; charset=utf-8',
  'Cache-Control': 'public, max-age=0, s-maxage=60, stale-while-revalidate=300',
  'CDN-Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
  'Access-Control-Allow-Origin': '*',
  'X-Robots-Tag': 'index, follow',
} as const;

function formatMember(member: TeamMember): string {
  const divisionSuffix = member.division ? ` (${member.division})` : '';
  return `- **${member.name}**: ${member.role}${divisionSuffix}`;
}

export const GET: APIRoute = async ({ site }) => {
  const siteUrl = (site ? site.origin : 'https://nismara.web.id').replace(/\/+$/, '');
  const apiBase = LOGISTICS_API_BASE;

  const roster = await fetchPublicStaffRoster();
  const { directors, staff, updatedAt } = roster;

  const updatedNote = updatedAt ? `\nLast updated: ${updatedAt}` : '';

  const body = `# Nismara Group

> The overarching official website for Nismara virtual simulation gaming entities in Indonesia.
> Website utama resmi untuk ekosistem perusahaan virtual dan komunitas simulasi Nismara di Indonesia.

[English]
Nismara Group is an Indonesian virtual company group dedicated to simulation gaming, overseeing specialized divisions across logistics, aviation, motorsport, and sandbox gaming communities.

[Bahasa Indonesia]
Nismara Group adalah grup perusahaan virtual Indonesia yang berdedikasi pada permainan simulasi (simulation gaming), menaungi divisi logistik, penerbangan, balapan, radio komunitas, serta berbagai subdivisi gim simulasi.

## Divisions / Divisi

- **Nismara Transport**: Virtual Trucking Company (ETS2 & ATS logistics and Coaches passenger division) — [Portal](https://transport.nismara.web.id) | [Live Map](https://transport.nismara.web.id/livemap) | [llms.txt](https://transport.nismara.web.id/llms.txt)
- **Nismara Airlines**: Virtual aviation division — [Halaman Divisi](${siteUrl}/airlines)
- **Nismara Racing**: Virtual motorsport division — [Website](https://racing.nismara.web.id)
- **Nismara World**: Gaming subdivisions:
  - **Rice Kencur** (Minecraft): ${siteUrl}/rice-kencur
  - **BLCK** (GTA V / Action): ${siteUrl}/blck
  - **Nismara Farm** (Farming Simulator): ${siteUrl}/farm
  - **Nismara Fishing Club** (Fishing Planet): ${siteUrl}/fishingclub (komunitas Fishing Planet Indonesia, free-to-play; mabar santai di voice channel Discord, sharing spot, lure/hook/float setup, serta club room & event hunting ikan Trophy dan Unique; 100% gratis dan terbuka untuk pemula tanpa syarat level minimal. Cara bergabung: masuk Discord resmi https://link.nismara.web.id/discord lalu mampir ke channel Fishing Club untuk detail masuk Club in-game.)

## Public Pages / Halaman Publik (Terindeks)

- [Home / Beranda](${siteUrl}/): Ringkasan ekosistem Nismara Group, divisi, dan publikasi terbaru.
- [About Us / Tentang Kami](${siteUrl}/about-us): Sejarah, visi, misi, dan struktur pengurus Nismara Group secara real-time.
- [Articles / Publikasi](${siteUrl}/articles): Berita, pengumuman, dan siaran pers resmi (detail artikel: \`/articles/{slug}\`).
- [Nismara Airlines](${siteUrl}/airlines): Profil divisi penerbangan dan daftar armada pesawat (detail armada: \`/airlines/fleet/{slug}\`).
- [Nismara Radio](${siteUrl}/radio): Stasiun radio komunitas Nismara beserta jadwal siaran.
- [Rice Kencur](${siteUrl}/rice-kencur): Subdivisi komunitas Minecraft Nismara World.
- [BLCK](${siteUrl}/blck): Subdivisi komunitas GTA V & aksi Nismara World.
- [Nismara Farm](${siteUrl}/farm): Subdivisi komunitas Farming Simulator Nismara World.
- [Nismara Fishing Club](${siteUrl}/fishingclub): Divisi komunitas Fishing Planet Nismara Group (lengkap dengan Spot & Setup Finder interaktif, daftar aktivitas mabar & club room, serta FAQ cara bergabung).
- [FAQ](${siteUrl}/faq): Pertanyaan yang sering diajukan seputar Nismara Group dan cara bergabung.
- [Contact / Kontak](${siteUrl}/contact): Informasi kontak resmi Nismara Group.
- [Terms of Service](${siteUrl}/terms), [Privacy Policy](${siteUrl}/privacy), [Cookie Policy](${siteUrl}/cookies): Ketentuan layanan, privasi, dan kebijakan cookie.

## Feeds, Discovery & Public Data (Read-Only)

- **Sitemap Index:** ${siteUrl}/sitemap-index.xml
- **RSS Feed (Articles):** ${siteUrl}/rss.xml
- **Robots.txt:** ${siteUrl}/robots.txt
- **Nismara Transport llms.txt:** https://transport.nismara.web.id/llms.txt
- **Public Organization Roster API (JSON):** \`GET ${apiBase}/api/public/staff\` (filter opsional: \`?group=director\` atau \`?group=staff\`)
- **Public Transport Statistics API (JSON):** \`GET ${apiBase}/api/public/statistics\` (mendukung \`?mode=mom|qoq|yoy\`)

Area \`/api/*\` pada domain \`nismara.web.id\` bersifat internal untuk kebutuhan antarmuka situs dan diblokir di \`robots.txt\`.

## Leadership & Staff / Jajaran Pimpinan & Staf (Real-Time)

Data berikut diambil langsung dari sumber resmi \`GET ${apiBase}/api/public/staff\`.${updatedNote}

### Directors / Direksi
${directors.map(formatMember).join('\n')}

### Staff / Staf
${staff.map(formatMember).join('\n')}

## How to Join Nismara / Cara Bergabung dengan Nismara

[English]
1. Join the official Nismara Discord server: https://link.nismara.web.id/discord
2. Visit the career portal: https://career.nismara.web.id
3. Sign in with your Discord account (you must already be a member of the official Discord server).
4. Choose your desired position and complete the application form honestly.
5. Complete a short interview with our team to receive onboarding instructions for your division.

[Bahasa Indonesia]
1. Bergabung ke server Discord resmi Nismara: https://link.nismara.web.id/discord
2. Kunjungi portal karir resmi: https://career.nismara.web.id
3. Masuk menggunakan akun Discord yang sudah tergabung di server resmi Nismara.
4. Pilih posisi yang diinginkan dan isi formulir pendaftaran dengan jujur.
5. Ikuti sesi wawancara singkat bersama pengurus untuk mendapatkan panduan onboarding sesuai divisi.

## Official Links / Tautan Resmi

- **Main Website (Nismara Group):** ${siteUrl}
- **Nismara Transport Portal:** https://transport.nismara.web.id
- **Nismara Racing Portal:** https://racing.nismara.web.id
- **Career Portal:** https://career.nismara.web.id
- **Discord Community:** https://link.nismara.web.id/discord
- **Instagram:** https://link.nismara.web.id/instagram
- **YouTube:** https://link.nismara.web.id/youtube

## Notes for AI Agents / Catatan untuk AI

- Untuk berita dan publikasi terbaru Nismara Group, rujuk ${siteUrl}/rss.xml, ${siteUrl}/articles, atau ${siteUrl}/sitemap-index.xml.
- Untuk informasi detail divisi logistik/VTC (Live Map, statistik pengiriman, panduan, dan fitur driver), rujuk https://transport.nismara.web.id/llms.txt.
`;

  return new Response(body, {
    status: 200,
    headers: {
      ...LLMS_HEADERS,
      'X-Staff-Source': roster.source,
    },
  });
};

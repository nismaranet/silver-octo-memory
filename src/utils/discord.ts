export interface DiscordStats {
  activeMembers: number;
  staffs: number;
  drivers: number;
  interns: number;
  racers: number;
  riceKencur: number;
  totalMembers: number;
  updatedAt: string;
}

// In-memory cache for SSR / Node runtime
let cachedStats: DiscordStats | null = null;
let lastFetchTime = 0;
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes cache

export async function getDiscordStats(): Promise<DiscordStats> {
  const now = Date.now();
  if (cachedStats && now - lastFetchTime < CACHE_TTL_MS) {
    return cachedStats;
  }

  const botToken = import.meta.env.DISCORD_BOT_TOKEN || process.env.DISCORD_BOT_TOKEN;
  const guildId = import.meta.env.DISCORD_GUILD_ID || process.env.DISCORD_GUILD_ID;

  if (!botToken || !guildId) {
    console.warn('[Discord] DISCORD_BOT_TOKEN or DISCORD_GUILD_ID is not configured.');
    return (
      cachedStats || {
        activeMembers: 340,
        staffs: 16,
        drivers: 104,
        interns: 32,
        racers: 179,
        riceKencur: 81,
        totalMembers: 750,
        updatedAt: new Date().toISOString(),
      }
    );
  }

  const staffRoleIds = [
    import.meta.env.DISCORD_STAFF_GENERAL_MANAGER_ROLE_ID || process.env.DISCORD_STAFF_GENERAL_MANAGER_ROLE_ID,
    import.meta.env.DISCORD_STAFF_GM_RACING_ROLE_ID || process.env.DISCORD_STAFF_GM_RACING_ROLE_ID,
    import.meta.env.DISCORD_STAFF_DEPUTY_ROLE_ID || process.env.DISCORD_STAFF_DEPUTY_ROLE_ID,
    import.meta.env.DISCORD_STAFF_DIRECTOR_ROLE_ID || process.env.DISCORD_STAFF_DIRECTOR_ROLE_ID,
    import.meta.env.DISCORD_MANAGER_ROLE_ID || process.env.DISCORD_MANAGER_ROLE_ID,
    import.meta.env.DISCORD_MANAGER_RACING_ROLE_ID || process.env.DISCORD_MANAGER_RACING_ROLE_ID,
  ].filter(Boolean) as string[];

  const driverRoleId = import.meta.env.DISCORD_DRIVER_ROLE_ID || process.env.DISCORD_DRIVER_ROLE_ID;
  const internRoleId = import.meta.env.DISCORD_INTERN_ROLE_ID || process.env.DISCORD_INTERN_ROLE_ID;
  const racerRoleId = import.meta.env.DISCORD_RACER_ROLE_ID || process.env.DISCORD_RACER_ROLE_ID;
  const racekencurRoleId = import.meta.env.DISCORD_RACEKENCUR_ROLE_ID || process.env.DISCORD_RACEKENCUR_ROLE_ID;

  const memberRoleIds = [driverRoleId, internRoleId, racerRoleId, racekencurRoleId].filter(Boolean) as string[];

  try {
    const allMembers: Array<{ user?: { id: string; bot?: boolean }; roles?: string[] }> = [];
    let after = '0';

    while (true) {
      const url = `https://discord.com/api/v10/guilds/${guildId}/members?limit=1000${after !== '0' ? `&after=${after}` : ''}`;
      const res = await fetch(url, {
        headers: {
          Authorization: `Bot ${botToken}`,
          'User-Agent': 'NismaraGroupWeb/1.0',
        },
      });

      if (!res.ok) {
        console.error(`[Discord API] Fetch members failed with status ${res.status}: ${await res.text()}`);
        break;
      }

      const members = await res.json();
      if (!Array.isArray(members) || members.length === 0) break;

      allMembers.push(...members);
      if (members.length < 1000) break;
      after = members[members.length - 1].user?.id || '0';
      if (after === '0') break;
    }

    if (allMembers.length === 0 && cachedStats) {
      return cachedStats;
    }

    const staffMembers = new Set<string>();
    const driverMembers = new Set<string>();
    const internMembers = new Set<string>();
    const racerMembers = new Set<string>();
    const racekencurMembers = new Set<string>();
    const activeMembers = new Set<string>();
    let totalNonBot = 0;

    allMembers.forEach((member) => {
      if (member.user?.bot) return;
      totalNonBot++;

      const userId = member.user?.id;
      if (!userId) return;

      const roles = member.roles || [];
      const isStaff = roles.some((r) => staffRoleIds.includes(r));
      const isMember = roles.some((r) => memberRoleIds.includes(r));

      if (isStaff) {
        staffMembers.add(userId);
      }

      if (driverRoleId && roles.includes(driverRoleId)) driverMembers.add(userId);
      if (internRoleId && roles.includes(internRoleId)) internMembers.add(userId);
      if (racerRoleId && roles.includes(racerRoleId)) racerMembers.add(userId);
      if (racekencurRoleId && roles.includes(racekencurRoleId)) racekencurMembers.add(userId);

      if (isStaff || isMember) {
        activeMembers.add(userId);
      }
    });

    cachedStats = {
      activeMembers: activeMembers.size,
      staffs: staffMembers.size,
      drivers: driverMembers.size,
      interns: internMembers.size,
      racers: racerMembers.size,
      riceKencur: racekencurMembers.size,
      totalMembers: totalNonBot,
      updatedAt: new Date().toISOString(),
    };
    lastFetchTime = now;

    return cachedStats;
  } catch (error) {
    console.error('[Discord] Error fetching discord stats:', error);
    return (
      cachedStats || {
        activeMembers: 340,
        staffs: 16,
        drivers: 104,
        interns: 32,
        racers: 179,
        riceKencur: 81,
        totalMembers: 750,
        updatedAt: new Date().toISOString(),
      }
    );
  }
}

import type { APIRoute } from 'astro';
import { getDiscordStats } from '../../utils/discord';

export const prerender = false;

export const GET: APIRoute = async () => {
  try {
    const stats = await getDiscordStats();
    return new Response(JSON.stringify(stats), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=1800',
      },
    });
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message || 'Failed to fetch Discord stats' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};

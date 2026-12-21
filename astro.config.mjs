// @ts-check
import { defineConfig } from 'astro/config';
import { loadEnv } from 'vite';

import tailwindcss from '@tailwindcss/vite';
import react from '@astrojs/react';
import sanity from '@sanity/astro';

const { PUBLIC_SANITY_PROJECT_ID, PUBLIC_SANITY_DATASET } = loadEnv(
  process.env.NODE_ENV ?? "development",
  process.cwd(),
  ""
);

import sitemap from '@astrojs/sitemap';
import vercel from '@astrojs/vercel';

// https://astro.build/config
export default defineConfig({
  site: 'https://nismara.web.id',
  adapter: vercel(),
  vite: {
    plugins: [tailwindcss()],
    optimizeDeps: {
      exclude: ['sanity', 'styled-components'],
      include: ['react/compiler-runtime']
    }
  },

  integrations: [
    react(),
    sitemap({
      customPages: ['https://nismara.web.id/about-us'],
      filter: (page) => {
        const pathname = new URL(page).pathname;
        if (pathname === '/404' || pathname === '/404/') return false;
        if (/^\/\d{4}\/\d{2}\/\d{2}\//.test(pathname)) return false;
        if (pathname.startsWith('/api/') || pathname.startsWith('/.well-known/')) return false;
        return true;
      },
    }),
    sanity({
    projectId: PUBLIC_SANITY_PROJECT_ID || 'yi1d1k89',
    dataset: PUBLIC_SANITY_DATASET || 'production',
    apiVersion: '2024-03-15',
    useCdn: false
  })]
});
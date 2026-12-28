import type { APIRoute } from 'astro';

export const GET: APIRoute = async () => {
  const catalog = {
    linkset: [
      {
        anchor: "https://nismara.web.id/",
        "describedby": [
          {
            href: "https://nismara.web.id/llms.txt",
            type: "text/plain"
          },
          {
            href: "https://transport.nismara.web.id/llms-full.txt",
            type: "text/plain"
          }
        ],
        "alternate": [
          {
            href: "https://nismara.web.id/rss.xml",
            type: "application/rss+xml"
          }
        ]
      },
      {
        anchor: "https://transport.nismara.web.id/api/public/statistics",
        "service-doc": [
          {
            href: "https://transport.nismara.web.id/llms.txt",
            type: "text/plain"
          },
          {
            href: "https://transport.nismara.web.id/llms-full.txt",
            type: "text/plain"
          }
        ]
      },
      {
        anchor: "https://transport.nismara.web.id/api/public/staff",
        "service-doc": [
          {
            href: "https://transport.nismara.web.id/llms.txt",
            type: "text/plain"
          },
          {
            href: "https://transport.nismara.web.id/llms-full.txt",
            type: "text/plain"
          }
        ]
      }
    ]
  };

  return new Response(JSON.stringify(catalog), {
    status: 200,
    headers: {
      "Content-Type": "application/linkset+json",
      "Cache-Control": "public, max-age=86400"
    }
  });
};

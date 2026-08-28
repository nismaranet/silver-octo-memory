import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';
import { getArticles } from '../utils/sanity';

function extractExcerpt(article: any): string {
  if (article.seoDescription && typeof article.seoDescription === 'string' && article.seoDescription.trim().length > 0) {
    return article.seoDescription.trim();
  }

  if (Array.isArray(article.body)) {
    const text = article.body
      .filter((block: any) => block._type === 'block' && Array.isArray(block.children))
      .map((block: any) =>
        block.children
          .map((child: any) => child.text || '')
          .join('')
      )
      .filter(Boolean)
      .join(' ')
      .trim();

    if (text.length > 0) {
      return text.length > 200 ? `${text.substring(0, 197)}...` : text;
    }
  }

  return `Read ${article.title} on Nismara Group Publications.`;
}

export const GET: APIRoute = async (context) => {
  const articles = await getArticles();

  return rss({
    title: 'Nismara Group',
    description: 'Latest articles and news from Nismara Group.',
    site: context.site || 'https://nismara.web.id',
    items: articles.map((article: any) => ({
      title: article.title,
      pubDate: new Date(article.publishedAt || Date.now()),
      description: extractExcerpt(article),
      link: `/articles/${article.slug.current}/`,
      categories: article.categories?.map((c: any) => c.title).filter(Boolean),
    })),
    customData: `<language>id</language>`,
  });
};

import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { brand } from '../config/site';
import { getOriginalPublishedArticles } from '../lib/content';

export async function GET(context: APIContext) {
  const articles = await getOriginalPublishedArticles();
  return rss({
    title: `${brand.name} articles`,
    description: `${brand.tagline} ${brand.scope}`,
    site: context.site ?? 'https://bits.pm',
    trailingSlash: true,
    items: articles.map((entry) => ({
      title: entry.data.title,
      description: entry.data.summary,
      pubDate: entry.data.publishedAt as Date,
      link: `/insights/${entry.data.slug}/`,
      categories: entry.data.tags,
      author: entry.data.author,
    })),
  });
}

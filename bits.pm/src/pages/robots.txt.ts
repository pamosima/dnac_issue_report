import type { APIContext } from 'astro';
import { noindex } from '../config/runtime';

export function GET(context: APIContext) {
  const site = context.site ?? new URL('https://bits.pm');
  const body = noindex
    ? 'User-agent: *\nDisallow: /\n'
    : `User-agent: *\nAllow: /\n\nSitemap: ${new URL('/sitemap-index.xml', site).toString()}\n`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}

import { SITE_ENV, SHOW_DRAFTS, SUBSTACK_BASE_URL } from 'astro:env/server';
import { resolveNewsletter } from './site';

export const includeDrafts = SHOW_DRAFTS;
export const isPreview = SITE_ENV === 'preview';
/** Preview, draft-review and local builds must never be indexed. */
export const noindex = isPreview || includeDrafts;
export const newsletter = resolveNewsletter(SUBSTACK_BASE_URL);

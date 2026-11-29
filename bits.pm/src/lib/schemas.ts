import type { ImageMetadata } from 'astro';
import { z } from 'astro/zod';

type ImageHelper = () => z.ZodType<ImageMetadata>;

const slug = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, digits and single hyphens.');

const httpsUrl = z
  .url()
  .refine((value) => value.startsWith('https://'), 'External links must use HTTPS.');

const partialDate = z
  .string()
  .regex(/^\d{4}(-\d{2}(-\d{2})?)?$/, 'Use YYYY, YYYY-MM or YYYY-MM-DD.');

export const contentStatus = z.enum(['draft', 'published']);

/**
 * Shared metadata for locally authored Markdown content (articles and lab notes).
 * `publishedAt` is mandatory for published entries and must stay unset for drafts.
 */
export function editorialSchema(image: ImageHelper) {
  return z
    .object({
      title: z.string().min(1),
      slug,
      summary: z.string().min(1),
      status: contentStatus,
      publishedAt: z.coerce.date().optional(),
      updatedAt: z.coerce.date().optional(),
      cover: image().optional(),
      coverAlt: z.string().min(1).optional(),
      author: z.string().default('Patrick Mosimann'),
      contributors: z.array(z.string().min(1)).default([]),
      tags: z.array(z.string().min(1)).default([]),
      featured: z.boolean().default(false),
      externalUrl: httpsUrl.optional(),
    })
    .superRefine((value, ctx) => {
      if (value.status === 'published' && !value.publishedAt) {
        ctx.addIssue({
          code: 'custom',
          path: ['publishedAt'],
          message: 'Published content requires publishedAt.',
        });
      }
      if (value.cover && !value.coverAlt) {
        ctx.addIssue({
          code: 'custom',
          path: ['coverAlt'],
          message: 'Cover images require descriptive alt text (coverAlt).',
        });
      }
    });
}

export function articleSchema(image: ImageHelper) {
  return editorialSchema(image).and(
    z.object({ kind: z.enum(['insights', 'code', 'talks', 'weekly']).default('insights') }),
  );
}

export function labSchema(image: ImageHelper) {
  return editorialSchema(image).and(z.object({ codeUrl: httpsUrl.optional() }));
}

export const talkLinkSchema = z.object({
  type: z.enum(['slides', 'event', 'repository', 'recording']),
  label: z.string().min(1),
  url: httpsUrl,
});

export const talkSchema = z.object({
  id: slug,
  title: z.string().min(1),
  event: z.string().min(1),
  eventDate: partialDate,
  status: z.enum(['past', 'upcoming', 'unverified']),
  location: z.string().optional(),
  sessionId: z.string().optional(),
  speakers: z.array(z.string().min(1)).min(1),
  links: z.array(talkLinkSchema).default([]),
  /** When false, the UI shows `note` so unconfirmed details are never presented as fact. */
  verified: z.boolean().default(false),
  note: z.string().optional(),
});

export const projectSchema = z.object({
  id: slug,
  name: z.string().min(1),
  description: z.string().min(1),
  repositoryUrl: httpsUrl.refine(
    (value) => value.startsWith('https://github.com/'),
    'Repository URLs must point to GitHub.',
  ),
  topics: z.array(z.string().min(1)).default([]),
  documentationUrl: httpsUrl.optional(),
  relatedTalkId: slug.optional(),
  featured: z.boolean().default(false),
  order: z.number().int().default(100),
});

export const videoSchema = z.object({
  id: slug,
  title: z.string().min(1),
  url: httpsUrl,
  /** YouTube video ID, reserved for an optional consent-gated embed. */
  embedId: z.string().optional(),
  publishedAt: partialDate.optional(),
  speakers: z.array(z.string().min(1)).min(1),
  source: z.string().min(1),
  talkId: slug.optional(),
  verified: z.boolean().default(false),
  note: z.string().optional(),
});

export type Talk = z.infer<typeof talkSchema>;
export type Project = z.infer<typeof projectSchema>;
export type Video = z.infer<typeof videoSchema>;

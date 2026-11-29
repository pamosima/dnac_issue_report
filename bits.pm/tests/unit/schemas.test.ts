import { z } from 'astro/zod';
import { describe, expect, it } from 'vitest';
import {
  articleSchema,
  labSchema,
  projectSchema,
  talkSchema,
  videoSchema,
} from '../../src/lib/schemas';

const image = () => z.any();

const baseArticle = {
  title: 'A title',
  slug: 'a-title',
  summary: 'A summary',
  status: 'draft',
};

describe('article schema', () => {
  const schema = articleSchema(image as never);

  it('accepts a draft without a publication date', () => {
    expect(schema.safeParse(baseArticle).success).toBe(true);
  });

  it('requires publishedAt for published articles', () => {
    const result = schema.safeParse({ ...baseArticle, status: 'published' });
    expect(result.success).toBe(false);
    expect(JSON.stringify(result.error?.issues)).toContain('publishedAt');
  });

  it('accepts a published article with a date', () => {
    expect(
      schema.safeParse({ ...baseArticle, status: 'published', publishedAt: '2026-12-01' }).success,
    ).toBe(true);
  });

  it('requires alt text for cover images', () => {
    expect(schema.safeParse({ ...baseArticle, cover: 'cover.webp' }).success).toBe(false);
    expect(
      schema.safeParse({ ...baseArticle, cover: 'cover.webp', coverAlt: 'A chart' }).success,
    ).toBe(true);
  });

  it('rejects malformed slugs and non-HTTPS external URLs', () => {
    expect(schema.safeParse({ ...baseArticle, slug: 'Not A Slug' }).success).toBe(false);
    expect(schema.safeParse({ ...baseArticle, externalUrl: 'http://example.com/a' }).success).toBe(
      false,
    );
  });

  it('defaults the author and kind', () => {
    const parsed = schema.parse(baseArticle);
    expect(parsed.author).toBe('Patrick Mosimann');
    expect(parsed.kind).toBe('insights');
  });
});

describe('lab schema', () => {
  it('shares the publication rules', () => {
    const schema = labSchema(image as never);
    expect(schema.safeParse({ ...baseArticle, status: 'published' }).success).toBe(false);
  });
});

describe('talk schema', () => {
  const talk = {
    id: 'a-talk',
    title: 'T',
    event: 'E',
    eventDate: '2026-03',
    status: 'past',
    speakers: ['Patrick Mosimann'],
  };

  it('accepts partial dates', () => {
    for (const eventDate of ['2026', '2026-03', '2026-03-12']) {
      expect(talkSchema.safeParse({ ...talk, eventDate }).success).toBe(true);
    }
    expect(talkSchema.safeParse({ ...talk, eventDate: 'March 2026' }).success).toBe(false);
  });

  it('defaults to unverified details', () => {
    expect(talkSchema.parse(talk).verified).toBe(false);
  });

  it('requires HTTPS links', () => {
    const links = [{ type: 'slides', label: 'Slides', url: 'http://example.com/a.pdf' }];
    expect(talkSchema.safeParse({ ...talk, links }).success).toBe(false);
  });
});

describe('project and video schemas', () => {
  it('limits repositories to GitHub', () => {
    const project = {
      id: 'p',
      name: 'P',
      description: 'D',
      repositoryUrl: 'https://example.com/x',
    };
    expect(projectSchema.safeParse(project).success).toBe(false);
    expect(
      projectSchema.safeParse({ ...project, repositoryUrl: 'https://github.com/pamosima/x' })
        .success,
    ).toBe(true);
  });

  it('requires speaker attribution for videos', () => {
    const video = {
      id: 'v',
      title: 'V',
      url: 'https://www.youtube.com/watch?v=abc',
      source: 'YouTube',
      speakers: [],
    };
    expect(videoSchema.safeParse(video).success).toBe(false);
    expect(videoSchema.safeParse({ ...video, speakers: ['Patrick Mosimann'] }).success).toBe(true);
  });
});

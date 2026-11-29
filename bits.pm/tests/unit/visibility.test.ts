import { describe, expect, it } from 'vitest';
import { isVisible, readingTimeMinutes, sortEditorial } from '../../src/lib/visibility';

type Status = 'draft' | 'published';
const entry = (status: Status, publishedAt?: string, featured = false) => ({
  data: { status, publishedAt: publishedAt ? new Date(publishedAt) : undefined, featured },
});

describe('draft filtering', () => {
  it('hides drafts unless drafts are explicitly included', () => {
    expect(isVisible(entry('draft'), false)).toBe(false);
    expect(isVisible(entry('published', '2026-01-01'), false)).toBe(true);
    expect(isVisible(entry('draft'), true)).toBe(true);
  });
});

describe('editorial ordering', () => {
  it('puts featured first and sorts the rest by real date, newest first', () => {
    const a = entry('published', '2026-01-01');
    const b = entry('published', '2026-03-01');
    const c = entry('published', '2025-06-01', true);
    expect(sortEditorial([a, b, c])).toEqual([c, b, a]);
  });
});

describe('reading time', () => {
  it('is calculated from the words, ignoring code fences, with a one minute floor', () => {
    expect(readingTimeMinutes('short text')).toBe(1);
    const long = `${'word '.repeat(660)}\n\`\`\`\n${'code '.repeat(5000)}\n\`\`\``;
    expect(readingTimeMinutes(long)).toBe(3);
  });
});

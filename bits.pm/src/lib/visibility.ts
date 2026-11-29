interface HasStatus {
  data: { status: 'draft' | 'published' };
}

/** Drafts are only ever visible in an explicit local review build. */
export function isVisible(entry: HasStatus, includeDrafts: boolean): boolean {
  return includeDrafts || entry.data.status === 'published';
}

interface Publishable extends HasStatus {
  data: { status: 'draft' | 'published'; publishedAt?: Date | undefined; featured?: boolean };
}

/** Featured entries come first (manual selection), the rest by actual date, newest first. */
export function sortEditorial<T extends Publishable>(entries: readonly T[]): T[] {
  return [...entries].sort((a, b) => {
    const featured = Number(b.data.featured ?? false) - Number(a.data.featured ?? false);
    if (featured !== 0) return featured;
    return (b.data.publishedAt?.getTime() ?? 0) - (a.data.publishedAt?.getTime() ?? 0);
  });
}

export function readingTimeMinutes(markdown: string, wordsPerMinute = 220): number {
  const words = markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / wordsPerMinute));
}

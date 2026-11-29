import { describe, expect, it } from 'vitest';
import {
  compareDescending,
  eventWhen,
  formatDate,
  formatPartialDate,
  toIsoDate,
} from '../../src/lib/dates';
import { canonicalUrl, isHttpsUrl } from '../../src/lib/urls';

describe('dates', () => {
  it('never implies more precision than known', () => {
    expect(formatPartialDate('2026')).toBe('2026');
    expect(formatPartialDate('2026-03')).toBe('March 2026');
    expect(formatPartialDate('2026-11-12')).toBe('12 November 2026');
  });

  it('formats full dates in UTC', () => {
    const date = new Date('2026-11-12T00:00:00Z');
    expect(formatDate(date)).toBe('12 November 2026');
    expect(toIsoDate(date)).toBe('2026-11-12');
  });

  it('sorts mixed-precision dates newest first', () => {
    const input = ['2026-03', '2027', '2025-03', '2026-11-12', '2026'];
    expect([...input].sort(compareDescending)).toEqual([
      '2027',
      '2026-11-12',
      '2026',
      '2026-03',
      '2025-03',
    ]);
  });

  it('does not repeat a year already present in the event name', () => {
    expect(eventWhen('Cisco Live Las Vegas 2026', '2026')).toBe('Cisco Live Las Vegas 2026');
    expect(eventWhen('CHNUG #5', '2026-11-12')).toBe('CHNUG #5, 12 November 2026');
  });
});

describe('urls', () => {
  it('accepts only absolute HTTPS URLs', () => {
    expect(isHttpsUrl('https://github.com/pamosima')).toBe(true);
    expect(isHttpsUrl('http://github.com/pamosima')).toBe(false);
    expect(isHttpsUrl('javascript:alert(1)')).toBe(false);
    expect(isHttpsUrl('')).toBe(false);
    expect(isHttpsUrl(undefined)).toBe(false);
  });

  it('builds one canonical form with a trailing slash and no query', () => {
    expect(canonicalUrl('/about', 'https://bits.pm')).toBe('https://bits.pm/about/');
    expect(canonicalUrl('/about/?utm=x#top', 'https://bits.pm')).toBe('https://bits.pm/about/');
    expect(canonicalUrl('/rss.xml', 'https://bits.pm')).toBe('https://bits.pm/rss.xml');
  });
});

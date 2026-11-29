import { describe, expect, it } from 'vitest';
import {
  brand,
  confirmedLinks,
  contact,
  profileLinks,
  resolveNewsletter,
} from '../../src/config/site';

describe('brand copy', () => {
  it('matches the specification verbatim', () => {
    expect(brand.name).toBe('bits.pm');
    expect(brand.tagline).toBe('Beyond the headlines. Inside the technology.');
    expect(brand.taglineLines.join(' ')).toBe(brand.tagline);
    expect(brand.scope).toBe('Networking, automation, AI and the technology shaping our future.');
    expect(brand.signature).toBe('Bits by Patrick Mosimann');
    expect(brand.socialDisplayName).toBe('Bits by PM');
  });
});

describe('newsletter state', () => {
  it('stays in an honest coming-soon state without a confirmed HTTPS URL', () => {
    expect(resolveNewsletter(undefined)).toEqual({ status: 'coming-soon' });
    expect(resolveNewsletter('')).toEqual({ status: 'coming-soon' });
    expect(resolveNewsletter('http://insecure.example')).toEqual({ status: 'coming-soon' });
    expect(resolveNewsletter('not a url')).toEqual({ status: 'coming-soon' });
  });

  it('links to the publication subscribe page once confirmed', () => {
    expect(resolveNewsletter('https://notes.bits.pm/')).toEqual({
      status: 'live',
      baseUrl: 'https://notes.bits.pm',
      subscribeUrl: 'https://notes.bits.pm/subscribe',
    });
  });
});

describe('external profile configuration', () => {
  it('uses HTTPS everywhere and never renders unverified accounts', () => {
    for (const link of profileLinks) expect(link.url.startsWith('https://')).toBe(true);
    const confirmed = confirmedLinks().map((link) => link.id);
    expect(confirmed).toEqual(['github', 'linkedin', 'credly']);
    expect(confirmed).not.toContain('youtube-media');
    expect(confirmed).not.toContain('youtube-personal');
  });

  it('does not publish proposed mailboxes', () => {
    expect(contact.email).toBeNull();
  });
});

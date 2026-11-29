import { isHttpsUrl } from '../lib/urls';

export const SITE_URL = 'https://bits.pm';

/** Fixed brand copy. Preserve verbatim. */
export const brand = {
  name: 'bits.pm',
  tagline: 'Beyond the headlines. Inside the technology.',
  taglineLines: ['Beyond the headlines.', 'Inside the technology.'] as const,
  scope: 'Networking, automation, AI and the technology shaping our future.',
  signature: 'Bits by Patrick Mosimann',
  socialDisplayName: 'Bits by PM',
  mediaHandle: '@bitsbypm',
  personalHandle: '@pamosima',
  author: 'Patrick Mosimann',
  disclosure:
    'Personal views and independent engineering perspectives. Not an official Cisco publication.',
} as const;

export interface ProfileLink {
  id: string;
  label: string;
  url: string;
  /** Only `confirmed` links are rendered. Flip after the owner verifies the account. */
  status: 'confirmed' | 'unverified';
  scope: 'personal' | 'publication';
  /** Show in the footer and the Person JSON-LD `sameAs`. */
  footer: boolean;
}

export const profileLinks: readonly ProfileLink[] = [
  {
    id: 'github',
    label: 'GitHub',
    url: 'https://github.com/pamosima',
    status: 'confirmed',
    scope: 'personal',
    footer: true,
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    url: 'https://www.linkedin.com/in/mosimann/',
    status: 'confirmed',
    scope: 'personal',
    footer: true,
  },
  {
    id: 'credly',
    label: 'Credly',
    url: 'https://www.credly.com/users/pamosima',
    status: 'confirmed',
    scope: 'personal',
    footer: false,
  },
  {
    id: 'youtube-media',
    label: 'YouTube',
    url: 'https://www.youtube.com/@bitsbypm',
    status: 'unverified',
    scope: 'publication',
    footer: true,
  },
  {
    id: 'youtube-personal',
    label: 'YouTube (personal)',
    url: 'https://www.youtube.com/@pamosima',
    status: 'unverified',
    scope: 'personal',
    footer: true,
  },
];

export function confirmedLinks(filter?: (link: ProfileLink) => boolean): ProfileLink[] {
  return profileLinks.filter((link) => link.status === 'confirmed' && (filter?.(link) ?? true));
}

export function getProfileLink(id: string): ProfileLink | undefined {
  return confirmedLinks((link) => link.id === id)[0];
}

/** Intended Substack address. Not assumed to be active; never rendered unless confirmed. */
export const INTENDED_SUBSTACK_URL = 'https://bitsbypm.substack.com';

export type Newsletter =
  { status: 'coming-soon' } | { status: 'live'; baseUrl: string; subscribeUrl: string };

export function resolveNewsletter(baseUrl: string | undefined | null): Newsletter {
  const trimmed = baseUrl?.trim().replace(/\/+$/, '');
  if (!isHttpsUrl(trimmed)) return { status: 'coming-soon' };
  return { status: 'live', baseUrl: trimmed, subscribeUrl: `${trimmed}/subscribe` };
}

export const contact = {
  /** Set only once a mailbox or forwarding address is confirmed. Never publish a proposed address. */
  email: null as string | null,
  preferredProfileId: 'linkedin',
} as const;

export const legal = {
  /** Flip to true once the owner has reviewed the privacy notice. Until then a notice is shown. */
  privacyReviewed: false,
  privacyUpdated: '2026-11-29',
} as const;

export interface NavItem {
  label: string;
  href: string;
}

export const primaryNav: readonly NavItem[] = [
  { label: 'Insights', href: '/insights/' },
  { label: 'Lab', href: '/lab/' },
  { label: 'Code', href: '/code/' },
  { label: 'Talks', href: '/talks/' },
  { label: 'Videos', href: '/videos/' },
  { label: 'About', href: '/about/' },
];

export const footerNav: readonly NavItem[] = [
  ...primaryNav,
  { label: 'Contact', href: '/contact/' },
  { label: 'Subscribe', href: '/subscribe/' },
  { label: 'Privacy', href: '/privacy/' },
];

export const editorialLabels = {
  insights: 'bits.insights',
  lab: 'bits.lab',
  code: 'bits.code',
  talks: 'bits.talks',
  weekly: 'bits.weekly',
} as const;

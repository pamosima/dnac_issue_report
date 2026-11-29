import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import { projectSchema, talkSchema, videoSchema } from '../../src/lib/schemas';

const root = new URL('../../src/content/', import.meta.url).pathname;

function load<T>(folder: string, schema: { parse: (v: unknown) => T }): T[] {
  return readdirSync(join(root, folder))
    .filter((file) => file.endsWith('.yaml'))
    .map((file) => schema.parse(parse(readFileSync(join(root, folder, file), 'utf8'))));
}

const talks = load('talks', talkSchema);
const videos = load('videos', videoSchema);
const projects = load('projects', projectSchema);

describe('seed content', () => {
  it('has unique ids per collection', () => {
    for (const records of [talks, videos, projects]) {
      const ids = records.map((record) => record.id);
      expect(new Set(ids).size).toBe(ids.length);
    }
  });

  it('associates videos and projects with talks by id, without duplicate records', () => {
    const talkIds = new Set(talks.map((talk) => talk.id));
    for (const video of videos) if (video.talkId) expect(talkIds.has(video.talkId)).toBe(true);
    for (const project of projects) {
      if (project.relatedTalkId) expect(talkIds.has(project.relatedTalkId)).toBe(true);
    }
    const talkLinks = talks.flatMap((talk) => talk.links.map((link) => link.url));
    for (const video of videos) expect(talkLinks).not.toContain(video.url);
  });

  it('keeps the unconfirmed London session flagged and without a registration link', () => {
    const london = talks.find((talk) => talk.id === 'ciscolive-london-2027-brkops-2036');
    expect(london?.status).toBe('unverified');
    expect(london?.links).toEqual([]);
    expect(london?.verified).toBe(false);
  });

  it('shows a note for every record whose details are not confirmed', () => {
    for (const record of [...talks, ...videos]) {
      if (!record.verified) expect(record.note, record.id).toBeTruthy();
    }
  });

  it('lists the six specified repositories', () => {
    expect(projects.map((p) => p.repositoryUrl).sort()).toEqual(
      [
        'https://github.com/pamosima/BRKOPS-2357',
        'https://github.com/pamosima/PnPAutoClaim',
        'https://github.com/pamosima/RADKit-tools',
        'https://github.com/pamosima/meraki-ansible-plugin',
        'https://github.com/pamosima/netops-stack',
        'https://github.com/pamosima/network-mcp-docker-suite',
      ].sort(),
    );
  });

  it('contains no unpublished-as-published articles', () => {
    for (const folder of ['articles', 'labs']) {
      for (const file of readdirSync(join(root, folder))) {
        const text = readFileSync(join(root, folder, file), 'utf8');
        const status = text.match(/^status:\s*(\w+)/m)?.[1];
        if (status === 'published')
          expect(text, file).toMatch(/^publishedAt:\s*\d{4}-\d{2}-\d{2}/m);
      }
    }
  });
});

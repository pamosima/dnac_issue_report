import { getCollection, type CollectionEntry } from 'astro:content';
import { includeDrafts } from '../config/runtime';
import { compareDescending } from './dates';
import { isVisible, sortEditorial } from './visibility';

export type Article = CollectionEntry<'articles'>;
export type Lab = CollectionEntry<'labs'>;
export type TalkEntry = CollectionEntry<'talks'>;
export type ProjectEntry = CollectionEntry<'projects'>;
export type VideoEntry = CollectionEntry<'videos'>;

export async function getArticles(): Promise<Article[]> {
  const entries = await getCollection('articles', (entry) => isVisible(entry, includeDrafts));
  return sortEditorial(entries);
}

export async function getLabs(): Promise<Lab[]> {
  const entries = await getCollection('labs', (entry) => isVisible(entry, includeDrafts));
  return sortEditorial(entries);
}

/** Articles that are hosted in full on bits.pm, which are the only ones eligible for the RSS feed. */
export async function getOriginalPublishedArticles(): Promise<Article[]> {
  const entries = await getCollection(
    'articles',
    (entry) => entry.data.status === 'published' && !entry.data.externalUrl,
  );
  return sortEditorial(entries);
}

export async function getTalks(): Promise<TalkEntry[]> {
  const talks = await getCollection('talks');
  return talks.sort((a, b) => compareDescending(a.data.eventDate, b.data.eventDate));
}

export async function getProjects(): Promise<ProjectEntry[]> {
  const projects = await getCollection('projects');
  return projects.sort(
    (a, b) => a.data.order - b.data.order || a.data.name.localeCompare(b.data.name),
  );
}

export async function getVideos(): Promise<VideoEntry[]> {
  return getCollection('videos');
}

export function videosForTalk(videos: readonly VideoEntry[], talkId: string): VideoEntry[] {
  return videos.filter((video) => video.data.talkId === talkId);
}

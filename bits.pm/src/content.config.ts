import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { articleSchema, labSchema, projectSchema, talkSchema, videoSchema } from './lib/schemas';

const markdown = (folder: string) =>
  glob({ pattern: '**/*.{md,mdx}', base: `./src/content/${folder}` });
const data = (folder: string) => glob({ pattern: '**/*.yaml', base: `./src/content/${folder}` });

export const collections = {
  articles: defineCollection({
    loader: markdown('articles'),
    schema: ({ image }) => articleSchema(image),
  }),
  labs: defineCollection({ loader: markdown('labs'), schema: ({ image }) => labSchema(image) }),
  talks: defineCollection({ loader: data('talks'), schema: talkSchema }),
  projects: defineCollection({ loader: data('projects'), schema: projectSchema }),
  videos: defineCollection({ loader: data('videos'), schema: videoSchema }),
};

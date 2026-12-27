import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const schema = z.object({
  title: z.string(),
  date: z.coerce.date(),
  description: z.string(),
  draft: z.boolean().default(false),
  byline: z.string().optional(),
});

export const collections = {
  notes: defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/notes' }),
    schema,
  }),
  archive: defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/archive' }),
    schema,
  }),
};

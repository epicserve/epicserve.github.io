import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const writing = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/writing' }),
  schema: z.object({
    title: z.string(),
    kind: z.enum(['post', 'til']),
    section: z.string().default('writing'),
    date: z.coerce.date(),
    draft: z.boolean().default(false),
    image: z.object({ path: z.string(), alt: z.string(), caption: z.string().optional() }).optional(),
  }),
});

export const collections = { writing };

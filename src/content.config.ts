import { defineCollection } from 'astro:content'
import { glob } from 'astro/loaders'
import { z } from 'astro/zod'
const key = z.string().regex(/^[a-z][a-z0-9-]*$/)
const library = defineCollection({
  loader: glob({ base: './content', pattern: '**/*.md', generateId: ({ entry }) => entry }),
  schema: z.object({
    id: key,
    title: z.string().min(1),
    category: z.string().min(1),
    summary: z.string().default(''),
    date: z.string().regex(/^\d{4}-\d\d-\d\d$/),
    tags: z.array(z.string()).default([]),
    layout: z.enum(['article', 'book']).default('article'),
    draft: z.boolean().default(false),
    cover: z.object({ type: z.number().int().min(0).max(2), label: z.string() }).optional(),
    legacy: z.string().optional(),
    legacyChapters: z.array(key).default([]),
    attachments: z.array(key).default([]),
  }),
})
export const collections = { library }

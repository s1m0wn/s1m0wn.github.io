import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// 2026-11-27-checksec.mdx -> checksec
const slugFromFile = ({ entry }: { entry: string }) =>
  entry.replace(/\.(md|mdx)$/, '').replace(/^\d{4}-\d{2}-\d{2}-/, '');

const writeups = defineCollection({
  loader: glob({ base: './src/content/writeups', pattern: '**/*.{md,mdx}', generateId: slugFromFile }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    tags: z.array(z.string()).default([]),
    kind: z.enum(['writeup', 'note', 'tooling', 'meta']).default('note'),
    draft: z.boolean().default(false),
    // Only for writeups of a machine or a challenge.
    target: z
      .object({
        name: z.string(),
        platform: z.string().optional(),
        os: z.string().optional(),
        difficulty: z.string().optional(),
        url: z.string().optional(),
      })
      .optional(),
  }),
});

const arsenal = defineCollection({
  loader: glob({ base: './src/content/arsenal', pattern: '**/*.md' }),
  schema: z.object({
    name: z.string(),
    summary: z.string(),
    kind: z.enum(['tool', 'config', 'project']),
    language: z.string().optional(),
    repo: z.string().optional(),
    install: z.string().optional(),
    includes: z.array(z.string()).default([]),
    order: z.number().default(0),
  }),
});

export const collections = { writeups, arsenal };

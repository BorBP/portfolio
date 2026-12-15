import { defineCollection } from 'astro:content'
import { glob } from 'astro/loaders'
import { projectFields } from './lib/project-schema'

const projects = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/projects' }),
  schema: ({ image }) =>
    projectFields
      .extend({ cover: image().optional() })
      .refine(({ cover, coverAlt }) => !cover || coverAlt, { error: 'cover necesita coverAlt' })
      .refine(({ repo, privateRepo }) => !(repo && privateRepo), { error: 'un repo privado no se enlaza' }),
})

export const collections = { projects }

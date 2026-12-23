import config from '@payload-config'
import { getPayload } from 'payload'
import { cache } from 'react'

import type { Media } from '@/payload-types'

export const getPayloadClient = cache(() => getPayload({ config }))

const visible = { hidden: { not_equals: true } }

/** Whether the site has any published projects and articles. The menu and sitemap leave out empty lists. */
export const publishedLists = cache(async () => {
  const payload = await getPayloadClient()
  const [projects, articles] = await Promise.all([
    payload.count({ collection: 'projects', where: visible }),
    payload.count({ collection: 'articles', where: visible }),
  ])
  return { projects: projects.totalDocs > 0, articles: articles.totalDocs > 0 }
})

/** One published project or article by its address. */
export const getBySlug = cache(async <C extends 'projects' | 'articles'>(collection: C, slug: string) => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({ collection, where: { ...visible, slug: { equals: slug } }, limit: 1, depth: 1 })
  return docs[0] ?? null
})

/** Published projects or articles, newest first. */
export async function listPublished<C extends 'projects' | 'articles'>(
  collection: C,
  { limit, page, except }: { limit: number; page?: number; except?: number },
) {
  const payload = await getPayloadClient()
  return payload.find({
    collection,
    where: except ? { ...visible, id: { not_equals: except } } : visible,
    limit,
    page,
    depth: 1,
  })
}

export function formatDate(iso: string, style: 'day' | 'month' = 'day') {
  return new Intl.DateTimeFormat('en-GB', {
    day: style === 'day' ? 'numeric' : undefined,
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Baghdad',
  }).format(new Date(iso))
}

/** The URL of an uploaded image, preferring a resized version. */
export function imageUrl(media: number | Media | null | undefined, size?: 'card' | 'large') {
  if (!media || typeof media !== 'object') return null
  return (size && media.sizes?.[size]?.url) || media.url || null
}

import type { MetadataRoute } from 'next'

import { listPublished } from '@/lib/data'
import { services } from '@/lib/services'
import { site } from '@/lib/site'

export const dynamic = 'force-dynamic'

const fixedPages = [
  '/',
  '/platform',
  '/platform/lns',
  '/services',
  ...services.map((s) => `/services/${s}`),
  '/why-iot',
  '/about',
  '/faq',
  '/contact',
  '/privacy',
  '/terms',
]

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [projects, articles] = await Promise.all([
    listPublished('projects', { limit: 5000 }),
    listPublished('articles', { limit: 5000 }),
  ])
  const list = (path: string, docs: { slug: string; updatedAt: string }[]) =>
    // An empty list has no page.
    docs.length ? [{ url: `${site.url}${path}` }, ...docs.map((d) => ({ url: `${site.url}${path}/${d.slug}`, lastModified: d.updatedAt }))] : []

  return [
    ...fixedPages.map((path) => ({ url: `${site.url}${path === '/' ? '' : path}` })),
    ...list('/projects', projects.docs),
    ...list('/articles', articles.docs),
  ]
}

import type { MetadataRoute } from 'next'

import { type Locale, routing } from '@/i18n/routing'
import { entryIndex, faqLanguages, listLanguages } from '@/lib/data'
import { services } from '@/lib/services'
import { languageLinks, legalLanguages, localePath, site } from '@/lib/site'

export const dynamic = 'force-dynamic'

const fixedPages = [
  '/',
  '/platform',
  '/platform/lns',
  '/services',
  ...services.map((s) => `/services/${s}`),
  '/why-iot',
  '/about',
  '/contact',
]

/** One entry for each language a page is written in, each naming the others as the page itself does. */
function entry(path: string, languages: readonly Locale[], lastModified?: string): MetadataRoute.Sitemap {
  const alternates = languages.length > 1 ? { languages: languageLinks(path, languages, site.url) } : undefined
  return languages.map((l) => {
    const address = localePath(l, path)
    return { url: `${site.url}${address === '/' ? '' : address}`, lastModified, alternates }
  })
}

async function list(collection: 'projects' | 'articles') {
  const entries = await entryIndex(collection)
  // An empty list has no page.
  if (!entries.length) return []
  return [...entry(`/${collection}`, await listLanguages(collection)), ...entries.flatMap((e) => entry(`/${collection}/${e.slug}`, e.languages, e.updatedAt))]
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return [
    ...fixedPages.flatMap((path) => entry(path, routing.locales)),
    ...entry('/faq', await faqLanguages()),
    ...['/privacy', '/terms'].flatMap((path) => entry(path, legalLanguages)),
    ...(await list('projects')),
    ...(await list('articles')),
  ]
}

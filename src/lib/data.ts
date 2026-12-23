import config from '@payload-config'
import { getPayload } from 'payload'
import { cache } from 'react'

import { type Locale, routing } from '@/i18n/routing'
import type { Media, Project } from '@/payload-types'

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

/** One published project or article by its address. A text without a translation comes in English. */
export const getBySlug = cache(async <C extends 'projects' | 'articles'>(collection: C, slug: string, locale: Locale) => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({ collection, locale, where: { ...visible, slug: { equals: slug } }, limit: 1, depth: 1 })
  return docs[0] ?? null
})

/** Published projects or articles, newest first. */
export async function listPublished<C extends 'projects' | 'articles'>(
  collection: C,
  locale: Locale,
  { limit, page, except }: { limit: number; page?: number; except?: number },
) {
  const payload = await getPayloadClient()
  return payload.find({
    collection,
    locale,
    where: except ? { ...visible, id: { not_equals: except } } : visible,
    limit,
    page,
    depth: 1,
  })
}

/** The languages a text has its own version in. English always counts, because the others fall back to it. */
const languagesOf = (text: unknown) => routing.locales.filter((l) => l === routing.defaultLocale || Boolean((text as Partial<Record<Locale, string>> | null)?.[l]))

/** The published projects or articles, each with its address, last change and the languages it is translated into. */
export async function entryIndex(collection: 'projects' | 'articles') {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({ collection, locale: 'all', where: visible, limit: 5000, depth: 0, select: { slug: true, title: true, updatedAt: true } })
  return docs.map((d) => ({ slug: d.slug, updatedAt: d.updatedAt, languages: languagesOf(d.title) }))
}

/** The languages a project or an article is translated into. */
export async function entryLanguages(collection: 'projects' | 'articles', id: number) {
  const payload = await getPayloadClient()
  return languagesOf((await payload.findByID({ collection, id, locale: 'all', depth: 0, select: { title: true } })).title)
}

/** The languages in which a list has at least one translated entry. */
export async function listLanguages(collection: 'projects' | 'articles') {
  const entries = await entryIndex(collection)
  return routing.locales.filter((l) => l === routing.defaultLocale || entries.some((e) => e.languages.includes(l)))
}

/** The languages in which every question of the FAQ is answered. */
export async function faqLanguages() {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({ collection: 'faq', locale: 'all', limit: 200, depth: 0, select: { answer: true } })
  return routing.locales.filter((l) => l === routing.defaultLocale || (docs.length > 0 && docs.every((d) => languagesOf(d.answer).includes(l))))
}

// Digits are 0-9 in every language, like the rest of the texts.
const dateLocale: Record<Locale, string> = { en: 'en-GB', ku: 'ckb-IQ-u-nu-latn', ar: 'ar-IQ-u-nu-latn' }

export function formatDate(locale: Locale, iso: string, style: 'day' | 'month' = 'day') {
  const format = (day?: 'numeric') =>
    new Intl.DateTimeFormat(dateLocale[locale], { day, month: 'long', year: 'numeric', timeZone: 'Asia/Baghdad' }).format(new Date(iso))
  // Kurdish without a day comes out as "2026 January", so take the day off the whole date instead.
  if (locale === 'ku' && style === 'month') return format('numeric').replace(/^\d+ی /, '')
  return format(style === 'day' ? 'numeric' : undefined)
}

/** The place and month under a project's picture. */
export const projectMeta = (locale: Locale, { location, completedAt }: Project) =>
  [location, formatDate(locale, completedAt, 'month')].filter(Boolean).join(locale === 'en' ? ', ' : '، ')

/** The URL of an uploaded image, preferring a resized version. */
export function imageUrl(media: number | Media | null | undefined, size?: 'card' | 'large') {
  if (!media || typeof media !== 'object') return null
  return (size && media.sizes?.[size]?.url) || media.url || null
}

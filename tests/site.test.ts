import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import robots from '@/app/robots'
import sitemap from '@/app/sitemap'
import { formatDate, imageUrl, projectMeta } from '@/lib/data'
import { services } from '@/lib/services'
import { pageMetadata, site as company } from '@/lib/site'
import type { Media, Project } from '@/payload-types'

import { createArticle, createProject, payload, resetDatabase } from './support/db'

// SITE_URL in docker-compose.test.yml
const site = 'https://test.example'

describe('what a page tells search engines and link previews', () => {
  it('gives its own title, description, address and picture', () => {
    const meta = pageMetadata({ locale: 'en', path: '/articles/lorawan', title: 'LoRaWAN', description: 'A guide', image: '/api/media/file/a.webp', type: 'article' })

    expect(meta).toMatchObject({ title: 'LoRaWAN', description: 'A guide', alternates: { canonical: '/articles/lorawan' } })
    expect(meta.openGraph).toMatchObject({ siteName: company.name, type: 'article', title: 'LoRaWAN', description: 'A guide', url: '/articles/lorawan', images: ['/api/media/file/a.webp'] })
  })

  it('names the page in every language it is written in, and itself as the original', () => {
    expect(pageMetadata({ locale: 'ku', path: '/about', title: 'About' })).toMatchObject({
      alternates: { canonical: '/ku/about', languages: { en: '/about', ku: '/ku/about', ar: '/ar/about', 'x-default': '/about' } },
      openGraph: { locale: 'ckb_IQ', url: '/ku/about' },
    })
    expect(pageMetadata({ locale: 'ar', path: '/', title: 'Home' }).alternates).toEqual({ canonical: '/ar', languages: { en: '/', ku: '/ku', ar: '/ar', 'x-default': '/' } })
  })

  it('names the English page as the original where the text is not translated', () => {
    expect(pageMetadata({ locale: 'ku', path: '/faq', title: 'FAQ', languages: ['en', 'ar'] }).alternates).toEqual({ canonical: '/faq', languages: { en: '/faq', ar: '/ar/faq', 'x-default': '/faq' } })
    expect(pageMetadata({ locale: 'ar', path: '/terms', title: 'Terms', languages: ['en'] }).alternates).toEqual({ canonical: '/terms', languages: undefined })
  })

  it('falls back to the default picture and no description', () => {
    const meta = pageMetadata({ locale: 'en', path: '/', title: 'Home', description: null, image: null })

    expect(meta.description).toBeUndefined()
    expect(meta.openGraph).toMatchObject({ type: 'website', images: ['/images/og-default.jpg'] })
  })
})

describe('the site’s own address', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.resetModules()
  })

  it('comes from SITE_URL, and is the dev site when that is not set', async () => {
    expect(company.url).toBe(site)

    vi.stubEnv('SITE_URL', '')
    vi.resetModules()
    expect((await import('@/lib/site')).site.url).toBe('http://localhost:4400')
  })
})

describe('formatting', () => {
  it('writes dates by the clock in Erbil, not the server’s', () => {
    expect(formatDate('en', '2026-03-05T10:00:00.000Z')).toBe('5 March 2026')
    // 23:59 and 00:00 in Erbil, which is three hours ahead of UTC.
    expect(formatDate('en', '2026-03-31T20:59:00.000Z')).toBe('31 March 2026')
    expect(formatDate('en', '2026-03-31T21:00:00.000Z')).toBe('1 April 2026')
    expect(formatDate('en', '2026-03-31T21:00:00.000Z', 'month')).toBe('April 2026')
  })

  it('writes the month in the language of the page, with the same digits everywhere', () => {
    const iso = '2026-12-22T09:00:00.000Z'
    expect(formatDate('ku', iso)).toBe('22ی کانونی یەکەمی 2026')
    expect(formatDate('ku', iso, 'month')).toBe('کانونی یەکەمی 2026')
    expect(formatDate('ar', iso)).toBe('22 كانون الأول 2026')
    expect(formatDate('ar', iso, 'month')).toBe('كانون الأول 2026')
    expect(projectMeta('en', { location: 'Erbil', completedAt: iso } as Project)).toBe('Erbil, December 2026')
    expect(projectMeta('ar', { location: null, completedAt: iso } as Project)).toBe('كانون الأول 2026')
  })

  it('picks the resized picture when there is one, the original otherwise, and nothing without a picture', () => {
    const media = { id: 1, url: '/a.webp', sizes: { card: { url: '/a-640.webp' }, large: { url: null } } } as Media

    expect(imageUrl(media, 'card')).toBe('/a-640.webp')
    expect(imageUrl(media, 'large')).toBe('/a.webp')
    expect(imageUrl(media)).toBe('/a.webp')
    for (const none of [7, null, undefined, { id: 1 } as Media]) expect(imageUrl(none, 'card')).toBeNull()
  })
})

describe('robots.txt', () => {
  it('keeps the admin and the API out of search engines, leaves uploaded pictures reachable and names the sitemap', () => {
    const { rules, sitemap: sitemapUrl } = robots()
    const [rule] = Array.isArray(rules) ? rules : [rules]

    expect(rule.disallow).toEqual(expect.arrayContaining(['/admin', '/api/']))
    expect(rule.allow).toContain('/api/media/file/')
    expect(sitemapUrl).toBe(`${site}/sitemap.xml`)
  })
})

describe('the sitemap', () => {
  beforeEach(resetDatabase)
  const urls = async () => (await sitemap()).map((e) => e.url)

  it('lists the fixed pages and every service once, and no empty lists', async () => {
    const all = await urls()

    for (const path of ['', '/platform', '/platform/lns', '/services', '/why-iot', '/about', '/faq', '/contact', '/privacy', '/terms', ...services.map((s) => `/services/${s}`)]) {
      expect(all).toContain(`${site}${path}`)
    }
    expect(all.filter((u) => /\/(projects|articles)/.test(u))).toEqual([])
    expect(new Set(all).size).toBe(all.length)
  })

  it('lists the fixed pages in all three languages, each naming the others, and the legal pages only in English', async () => {
    const all = await sitemap()
    const about = { languages: { en: `${site}/about`, ku: `${site}/ku/about`, ar: `${site}/ar/about`, 'x-default': `${site}/about` } }

    expect(all.filter((e) => e.url.endsWith('/about'))).toMatchObject([{ url: `${site}/about`, alternates: about }, { url: `${site}/ku/about`, alternates: about }, { url: `${site}/ar/about`, alternates: about }])
    expect(all.map((e) => e.url)).toEqual(expect.arrayContaining([site, `${site}/ku`, `${site}/ar`]))
    expect(all.filter((e) => /\/(privacy|terms)$/.test(e.url)).map((e) => [e.url, e.alternates])).toEqual([[`${site}/privacy`, undefined], [`${site}/terms`, undefined]])
  })

  it('lists an article or the FAQ in Kurdish and Arabic only once it is translated', async () => {
    const p = await payload()
    const article = await createArticle({ slug: 'lorawan' })
    await createArticle({ slug: 'english-only' })
    const [first, second] = [await p.create({ collection: 'faq', data: { question: 'One?', answer: '1' } }), await p.create({ collection: 'faq', data: { question: 'Two?', answer: '2' } })]
    const listed = async () => (await urls()).filter((u) => /\/(articles|faq)/.test(u)).map((u) => u.replace(site, '')).sort()
    expect(await listed()).toEqual(['/articles', '/articles/english-only', '/articles/lorawan', '/faq'])

    await p.update({ collection: 'articles', id: article.id, locale: 'ku', data: { title: 'تۆڕ' } })
    await p.update({ collection: 'faq', id: first.id, locale: 'ar', data: { question: 'واحد؟', answer: '1' } })
    expect(await listed()).toEqual(['/articles', '/articles/english-only', '/articles/lorawan', '/faq', '/ku/articles', '/ku/articles/lorawan'])

    await p.update({ collection: 'faq', id: second.id, locale: 'ar', data: { question: 'اثنان؟', answer: '2' } })
    expect(await listed()).toContain('/ar/faq')
  })

  it('lists published projects and articles with their list page and last change, and never hidden ones', async () => {
    const article = await createArticle({ slug: 'lorawan' })
    await createArticle({ slug: 'draft', hidden: true })
    await createProject({ slug: 'secret', hidden: true })
    const entries = async () => (await sitemap()).filter((e) => /\/(projects|articles)/.test(e.url))

    expect((await entries()).map((e) => e.url)).toEqual([`${site}/articles`, `${site}/articles/lorawan`])
    expect((await entries())[1].lastModified).toBe(article.updatedAt)

    await createProject({ slug: 'cold-store' })
    expect((await entries()).map((e) => e.url)).toEqual(expect.arrayContaining([`${site}/projects`, `${site}/projects/cold-store`]))
  })
})

import { NextIntlClientProvider } from 'next-intl'
import type { ReactNode } from 'react'
import { renderToReadableStream } from 'react-dom/server'
import { beforeEach, describe, expect, it } from 'vitest'

import ArticlePage, { generateMetadata as articleMetadata } from '@/app/(frontend)/[locale]/articles/[slug]/page'
import ArticlesPage, { generateMetadata as articlesMetadata } from '@/app/(frontend)/[locale]/articles/page'
import ContactPage from '@/app/(frontend)/[locale]/contact/page'
import FaqPage from '@/app/(frontend)/[locale]/faq/page'
import HomePage from '@/app/(frontend)/[locale]/page'
import PlatformPage from '@/app/(frontend)/[locale]/platform/page'
import PrivacyPage, { generateMetadata as privacyMetadata } from '@/app/(frontend)/[locale]/privacy/page'
import ProjectPage, { generateMetadata as projectMetadata } from '@/app/(frontend)/[locale]/projects/[slug]/page'
import ProjectsPage from '@/app/(frontend)/[locale]/projects/page'
import TermsPage, { generateMetadata as termsMetadata } from '@/app/(frontend)/[locale]/terms/page'
import WhyPage from '@/app/(frontend)/[locale]/why-iot/page'
import { publishedLists } from '@/lib/data'
import { legacyRedirects } from '@/lib/legacyRedirects'
import ar from '@/messages/ar.json'
import en from '@/messages/en.json'
import ku from '@/messages/ku.json'
import type { Article } from '@/payload-types'

import { createArticle, createMedia, createPartner, createProject, payload, picture, resetDatabase } from './support/db'
import { visitor } from './support/visitor'

// What staff publish in the admin has to reach the right pages, and what they hide must not.
// These tests read the records from the pages; the pages' own wording and look are left alone.
beforeEach(resetDatabase)

const messages = { en, ku, ar }

async function html(page: ReactNode | Promise<ReactNode>) {
  const stream = await renderToReadableStream(<NextIntlClientProvider locale={visitor.locale} timeZone="Asia/Baghdad" messages={messages[visitor.locale]}>{await page}</NextIntlClientProvider>)
  await stream.allReady
  return new Response(stream).text()
}
const slug = (value: string) => ({ params: Promise.resolve({ slug: value }) })
const query = (searchParams: Record<string, string | string[]> = {}) => ({ searchParams: Promise.resolve(searchParams) })
/** The entries a page links to, in order and once each. */
const linked = (page: string, kind: 'articles' | 'projects') => [...new Set([...page.matchAll(new RegExp(`href="/${kind}/([^"]+)"`, 'g'))].map((m) => m[1]))]
/** The structured data search engines read from the page. */
const structured = (page: string, type: string) =>
  [...page.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1])).find((d) => d['@type'] === type)
const notFound = { digest: expect.stringContaining('404') }

const day = (n: number) => new Date(Date.UTC(2026, 0, n, 9)).toISOString()

/** A rich text value, as the admin's editor saves it. */
const base = { format: '' as const, indent: 0, version: 1, direction: 'ltr' as const }
const text = (value: string) => ({ type: 'text', text: value, format: 0, detail: 0, mode: 'normal', style: '', version: 1 })
const richText = (...children: object[]) => ({ root: { type: 'root', ...base, children } }) as Article['content']
const paragraph = (...children: object[]) => ({ type: 'paragraph', ...base, textFormat: 0, children })

describe('projects', () => {
  it('have no page and no place in the menu until one is published', async () => {
    await createProject({ hidden: true })
    expect((await publishedLists()).projects).toBe(false)
    await expect(html(ProjectsPage())).rejects.toMatchObject(notFound)

    await createProject({ slug: 'cold-store' })
    expect((await publishedLists()).projects).toBe(true)
    expect(linked(await html(ProjectsPage()), 'projects')).toEqual(['cold-store'])
  })

  it('are listed newest first, without the hidden ones', async () => {
    await createProject({ slug: 'older', completedAt: day(1) })
    await createProject({ slug: 'newest', completedAt: day(20) })
    await createProject({ slug: 'hidden', completedAt: day(25), hidden: true })
    await createProject({ slug: 'middle', completedAt: day(10) })

    expect(linked(await html(ProjectsPage()), 'projects')).toEqual(['newest', 'middle', 'older'])
  })

  it('show their client, place, month and text on their own page', async () => {
    const cover = await createMedia('The cold store', await picture('cover.png', 2400, 1200))
    await createProject({ slug: 'cold-store', title: 'Cold store', client: 'Zagros Foods', location: 'Erbil', completedAt: day(15), cover: cover.id, content: richText(paragraph(text('Forty sensors.'))) })

    const page = await html(ProjectPage(slug('cold-store')))

    for (const part of ['Cold store', 'Zagros Foods', 'Erbil', 'January 2026', 'Forty sensors.', 'alt="The cold store"']) expect(page).toContain(part)
    expect(await projectMetadata(slug('cold-store'))).toMatchObject({ title: 'Cold store', openGraph: { images: [cover.sizes?.large?.url] } })
  })

  it('answer "not found" for a hidden or unknown address and give nothing away', async () => {
    await createProject({ slug: 'secret', hidden: true })

    for (const address of ['secret', 'unknown']) {
      await expect(html(ProjectPage(slug(address)))).rejects.toMatchObject(notFound)
      expect(await projectMetadata(slug(address))).toEqual({})
    }
  })
})

describe('articles', () => {
  it('fill pages of 12, newest first, without the hidden ones', async () => {
    await createArticle({ slug: 'hidden', publishedAt: day(28), hidden: true })
    for (let n = 1; n <= 13; n++) await createArticle({ slug: `day-${n}`, publishedAt: day(n) })
    const newestFirst = Array.from({ length: 13 }, (_, i) => `day-${13 - i}`)

    const [first, second] = [await html(ArticlesPage(query())), await html(ArticlesPage(query({ page: '2' })))]

    expect(linked(first, 'articles')).toEqual(newestFirst.slice(0, 12))
    expect(first).toContain('href="/articles?page=2"')
    expect(linked(second, 'articles')).toEqual(newestFirst.slice(12))
    expect(second).toContain('href="/articles"')
    expect(second).not.toContain('page=3')
    await expect(html(ArticlesPage(query({ page: '3' })))).rejects.toMatchObject(notFound)
  })

  it('show the first page for a page number that is not one', async () => {
    await createArticle({ slug: 'only' })

    for (const page of ['0', '-1', '1.5', 'abc', '1e3', '999999999999999999999', '', ['2', '3']]) {
      expect(linked(await html(ArticlesPage(query({ page }))), 'articles')).toEqual(['only'])
      expect((await articlesMetadata(query({ page }))).alternates?.canonical).toBe('/articles')
    }
    expect((await articlesMetadata(query({ page: '2' }))).alternates?.canonical).toBe('/articles?page=2')
  })

  it('have no list page and no place in the menu while none is published', async () => {
    await createArticle({ hidden: true })
    expect(await publishedLists()).toEqual({ projects: false, articles: false })
    await expect(html(ArticlesPage(query()))).rejects.toMatchObject(notFound)

    await createArticle()
    expect(await publishedLists()).toEqual({ projects: false, articles: true })
  })

  it('answer "not found" for a hidden or unknown address and give nothing away', async () => {
    await createArticle({ slug: 'secret', hidden: true })

    for (const address of ['secret', 'unknown', "x' or 1=1"]) {
      await expect(html(ArticlePage(slug(address)))).rejects.toMatchObject(notFound)
      expect(await articleMetadata(slug(address))).toEqual({})
    }
  })

  it('suggest the three newest other articles, never the article itself or a hidden one', async () => {
    for (let n = 1; n <= 5; n++) await createArticle({ slug: `day-${n}`, publishedAt: day(n) })
    await createArticle({ slug: 'hidden', publishedAt: day(9), hidden: true })

    // The address of the article itself is in its breadcrumb data, not in a link.
    expect(linked(await html(ArticlePage(slug('day-4'))), 'articles')).toEqual(['day-5', 'day-3', 'day-2'])
  })

  it('tell search engines their title, dates and picture, and prefer the SEO texts when staff fill them in', async () => {
    const cover = await createMedia('Cover', await picture('cover.png', 2400, 1200))
    const article = await createArticle({ slug: 'plain', title: 'Plain </script><b>title</b>', summary: 'The summary', cover: cover.id, publishedAt: day(3) })
    await createArticle({ slug: 'tuned', title: 'Plain title', summary: 'The summary', seo: { title: 'SEO title', description: 'SEO description' } })

    const page = await html(ArticlePage(slug('plain')))
    expect(page).not.toContain('</script><b>')
    expect(structured(page, 'Article')).toMatchObject({
      headline: 'Plain </script><b>title</b>',
      datePublished: day(3),
      dateModified: article.updatedAt,
      image: [`https://test.example${cover.sizes?.large?.url}`],
      mainEntityOfPage: 'https://test.example/articles/plain',
    })
    expect(await articleMetadata(slug('plain'))).toMatchObject({ title: article.title, description: 'The summary', alternates: { canonical: '/articles/plain' } })
    expect(await articleMetadata(slug('tuned'))).toMatchObject({ title: 'SEO title', description: 'SEO description' })
  })
})

describe('the text of an article', () => {
  const link = (relationTo: string, value: number) => ({
    type: 'link',
    ...base,
    version: 3,
    id: 'a'.repeat(24),
    fields: { linkType: 'internal', newTab: false, doc: { relationTo, value } },
    children: [text(`to ${relationTo} ${value}`)],
  })
  const links = (page: string) => Object.fromEntries([...page.matchAll(/<a href="([^"]*)"[^>]*>(to [^<]+)</g)].map((m) => [m[2], m[1]]))

  it('links to other articles and projects by their address, and to the list once they are hidden', async () => {
    const [article, project, hidden] = [await createArticle({ slug: 'lorawan' }), await createProject({ slug: 'cold-store' }), await createArticle({ slug: 'secret', hidden: true })]
    await createArticle({ slug: 'main', content: richText(paragraph(link('articles', article.id), link('projects', project.id), link('articles', hidden.id))) })

    expect(links(await html(ArticlePage(slug('main'))))).toEqual({
      [`to articles ${article.id}`]: '/articles/lorawan',
      [`to projects ${project.id}`]: '/projects/cold-store',
      [`to articles ${hidden.id}`]: '/articles',
    })
  })

  it('still shows after an article it links to is deleted', async () => {
    const gone = await createArticle({ slug: 'gone' })
    await createArticle({ slug: 'main', content: richText(paragraph(link('articles', gone.id)), paragraph(text('The rest of the text'))) })
    await (await payload()).delete({ collection: 'articles', id: gone.id })

    const page = await html(ArticlePage(slug('main')))

    expect(links(page)).toEqual({ [`to articles ${gone.id}`]: '/articles' })
    expect(page).toContain('The rest of the text')
  })
})

describe('the home page', () => {
  it('shows the three newest projects and articles and the partners in their order', async () => {
    for (let n = 1; n <= 4; n++) {
      await createProject({ slug: `project-day-${n}`, completedAt: day(n) })
      await createArticle({ slug: `article-day-${n}`, publishedAt: day(n) })
    }
    await createArticle({ slug: 'hidden', publishedAt: day(9), hidden: true })
    await createPartner({ name: 'Second partner', sortOrder: 2 })
    await createPartner({ name: 'First partner', sortOrder: 1, website: 'https://partner.example/' })

    const page = await html(HomePage())

    expect(linked(page, 'projects')).toEqual(['project-day-4', 'project-day-3', 'project-day-2'])
    expect(linked(page, 'articles')).toEqual(['article-day-4', 'article-day-3', 'article-day-2'])
    expect([...page.matchAll(/alt="(\w+ partner)"/g)].map((m) => m[1])).toEqual(['First partner', 'Second partner'])
    expect(page).toContain('href="https://partner.example/"')
  })

  it('opens on an empty site, without links to lists that have no page', async () => {
    const page = await html(HomePage())

    expect(page).toContain('<h1')
    expect(page).not.toMatch(/href="\/(projects|articles)"/)
  })
})

describe('the FAQ page', () => {
  it('shows the questions in their order, also to search engines', async () => {
    const p = await payload()
    await p.create({ collection: 'faq', data: { question: 'Second?', answer: 'Later', sortOrder: 2 } })
    await p.create({ collection: 'faq', data: { question: 'First?', answer: 'Now', sortOrder: 1 } })

    const page = await html(FaqPage())

    expect(page.lastIndexOf('First?')).toBeLessThan(page.lastIndexOf('Second?'))
    expect(structured(page, 'FAQPage').mainEntity).toMatchObject([
      { name: 'First?', acceptedAnswer: { text: 'Now' } },
      { name: 'Second?', acceptedAnswer: { text: 'Later' } },
    ])
  })

  it('has no question data for search engines while there are no questions', async () => {
    expect(structured(await html(FaqPage()), 'FAQPage')).toBeUndefined()
  })
})

describe('the contact page', () => {
  it('starts the form on the topic named in the link', async () => {
    const chosen = async (topic?: string) => (await html(ContactPage(query(topic ? { topic } : {})))).match(/<option value="([^"]+)" selected/)?.[1]

    expect(await chosen('platform')).toBe('platform')
    expect(await chosen('made-up')).toBe(await chosen())
  })
})

describe('redirects to a part of a page', () => {
  it('name a part that is on the page', async () => {
    const pages: Record<string, string> = { '/platform': await html(PlatformPage()), '/why-iot': await html(WhyPage()) }
    const targets = Object.values(legacyRedirects).filter((to) => to.includes('#'))

    expect(targets.length).toBeGreaterThan(0)
    for (const [path, part] of targets.map((to) => to.split('#'))) expect(pages[path], `${path}#${part}`).toContain(`id="${part}"`)
  })
})

describe('the Kurdish and Arabic pages', () => {
  const link = (id: number) => ({ type: 'link', ...base, version: 3, id: 'a'.repeat(24), fields: { linkType: 'internal', newTab: false, doc: { relationTo: 'articles', value: id } }, children: [text('more')] })
  const translate = async (id: number, locale: 'ku' | 'ar', data: Partial<Article>) => (await payload()).update({ collection: 'articles', id, locale, data })

  it('show the translation, and links that stay in the language', async () => {
    const other = await createArticle({ slug: 'other', publishedAt: day(1) })
    const article = await createArticle({ slug: 'lorawan', title: 'Networks', publishedAt: day(2) })
    await translate(article.id, 'ku', { title: 'تۆڕەکان', summary: 'پوختە', content: richText(paragraph(link(other.id))) })
    visitor.locale = 'ku'

    const page = await html(ArticlePage(slug('lorawan')))

    expect(page).toContain('تۆڕەکان')
    expect(page).not.toContain('Networks')
    expect(page).toContain('2ی کانوونی')
    expect([...page.matchAll(/href="(\/[^"]*)"/g)].map((m) => m[1]).filter((href) => !/^\/ku(\/|\?|$)/.test(href))).toEqual([])
    expect(page).toContain('href="/ku/articles/other"')
    expect(structured(page, 'Article').mainEntityOfPage).toBe('https://test.example/ku/articles/lorawan')
    expect(structured(page, 'BreadcrumbList').itemListElement[0].item).toBe('https://test.example/ku')
    expect(await articleMetadata(slug('lorawan'))).toMatchObject({ title: 'تۆڕەکان', alternates: { canonical: '/ku/articles/lorawan', languages: { en: '/articles/lorawan', ku: '/ku/articles/lorawan' } } })
  })

  it('show a text without a translation in English, marked as English, with the English page as the original', async () => {
    await createArticle({ slug: 'lorawan', title: 'Networks' })
    visitor.locale = 'ar'

    expect(await html(ArticlePage(slug('lorawan')))).toMatch(/<h1 lang="en" dir="ltr"[^>]*>Networks</)
    expect((await articleMetadata(slug('lorawan'))).alternates).toEqual({ canonical: '/articles/lorawan', languages: undefined })
  })

  it('show the legal pages in their own language, with every section and address of the English text', async () => {
    for (const [page, metadata, path] of [[PrivacyPage, privacyMetadata, '/privacy'], [TermsPage, termsMetadata, '/terms']] as const) {
      const parts = async () => (await html(page())).split('<article')[1].match(/<(h2|p|li|ul)\b|mailto:[^"]+/g)
      visitor.locale = 'en'
      const english = await parts()
      for (const [locale, letter] of [['ku', 'ە'], ['ar', 'ة']] as const) {
        visitor.locale = locale
        expect(await parts()).toEqual(english)
        expect((await html(page())).split('<article')[1]).toContain(letter)
        expect((await metadata()).alternates?.canonical).toBe(`/${locale}${path}`)
      }
    }
  })
})

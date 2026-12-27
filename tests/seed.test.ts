import { readdir } from 'fs/promises'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

import { articles, faq, partners } from '../seed/content'
import { translations } from '../seed/translations'
import { call } from './support/api'
import { payload, resetDatabase, uploadFolder } from './support/db'

const secret = process.env.PAYLOAD_SECRET!
const runSeeder = (authorization = `Bearer ${secret}`) => call('POST', '/seed', { headers: authorization ? { authorization } : {} })

const collections = ['partners', 'faq', 'articles', 'projects', 'media', 'messages', 'users'] as const
const counts = async () => {
  const p = await payload()
  return Object.fromEntries(await Promise.all(collections.map(async (collection) => [collection, (await p.count({ collection })).totalDocs])))
}
const nothing = Object.fromEntries(collections.map((c) => [c, 0]))
const everything = { ...nothing, partners: partners.length, faq: faq.length, articles: articles.length, media: partners.length + articles.length }

describe('running the seeder', () => {
  beforeEach(resetDatabase)
  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllEnvs()
  })

  it('refuses a request without the site’s secret and creates nothing', async () => {
    for (const authorization of ['', 'Bearer wrong', 'Bearer ', `JWT ${secret}`, `Bearer ${secret.slice(0, -1)}`]) {
      expect(await runSeeder(authorization)).toEqual({ status: 403, body: { error: 'Forbidden' } })
    }
    expect((await call('GET', '/seed')).status).toBe(404)
    expect(await counts()).toEqual(nothing)
  })

  it('refuses everyone when the site has no secret', async () => {
    vi.stubEnv('PAYLOAD_SECRET', '')
    for (const authorization of ['', 'Bearer ', 'Bearer undefined']) expect((await runSeeder(authorization)).status).toBe(403)
  })

  it('changes nothing in the database when a run fails part of the way', async () => {
    const p = await payload()
    const create = p.create.bind(p)
    // Articles come last, after the partners and FAQ have been created.
    vi.spyOn(p, 'create').mockImplementation(((options: Parameters<typeof create>[0]) =>
      options.collection === 'articles' ? Promise.reject(new Error('disk full')) : create(options)) as never)

    expect(await runSeeder()).toEqual({ status: 500, body: { error: 'disk full' } })
    expect(await counts()).toEqual(nothing)
  })

  // On a shared request the storage plugin puts the first picture in place of the later ones.
  it('uploads each picture on a request of its own', async () => {
    const p = await payload()
    const create = vi.spyOn(p, 'create')
    const update = vi.spyOn(p, 'update')

    expect((await runSeeder()).status).toBe(200)

    const uploads = create.mock.calls.filter(([o]) => o.collection === 'media').map(([o]) => o.req)
    expect(uploads).toHaveLength(partners.length + articles.length)
    expect(new Set(uploads).size).toBe(uploads.length)
    for (const [options] of update.mock.calls) expect(uploads).not.toContain(options.req)
  })

  it('fills only what is empty and leaves what staff made alone', async () => {
    const p = await payload()
    await p.create({ collection: 'faq', data: { question: 'Ours', answer: 'Made by staff' } })

    expect((await runSeeder()).status).toBe(200)

    expect((await p.find({ collection: 'faq' })).docs.map((d) => d.question)).toEqual(['Ours'])
    expect(await counts()).toEqual({ ...everything, faq: 1 })
  })
})

describe('a seeded site', () => {
  beforeAll(async () => {
    await resetDatabase()
    expect((await runSeeder()).status).toBe(200)
  })

  it('has all the first content, and no invented projects or accounts', async () => {
    expect(await counts()).toEqual(everything)
  })

  it('has the partners and FAQ as written, in the same order', async () => {
    const p = await payload()

    const partnerDocs = (await p.find({ collection: 'partners', pagination: false, depth: 1 })).docs
    expect(partnerDocs.map((d) => [d.name, d.website])).toEqual(partners.map((s) => [s.name, s.website]))
    expect(partnerDocs.map((d) => (d.logo as { alt: string }).alt)).toEqual(partners.map((s) => s.name))
    expect((await p.find({ collection: 'faq', pagination: false })).docs.map((d) => ({ question: d.question, answer: d.answer }))).toEqual(faq)
  })

  it('publishes the articles with a cover and their whole text, headings included', async () => {
    const { docs } = await (await payload()).find({ collection: 'articles', depth: 1, pagination: false })

    for (const seeded of articles) {
      const article = docs.find((d) => d.slug === seeded.slug)!
      expect(article).toMatchObject({ title: seeded.title, summary: seeded.summary, publishedAt: seeded.publishedAt, hidden: false, cover: { mimeType: 'image/webp' } })
      const blocks = article.content!.root.children as unknown as { type: string; children: { text: string }[] }[]
      expect(blocks.map((b) => `${b.type === 'heading' ? '## ' : ''}${b.children[0].text}`)).toEqual(seeded.content)
    }
  })

  it.each(['ku', 'ar'] as const)('has the whole FAQ and every article in %s too', async (locale) => {
    const p = await payload()
    const own = { locale, fallbackLocale: false, pagination: false } as const
    const { faq: questions, articles: texts } = translations[locale]

    expect((await p.find({ collection: 'faq', ...own })).docs.map((d) => ({ question: d.question, answer: d.answer }))).toEqual(questions)
    expect(questions).toHaveLength(faq.length)
    const { docs } = await p.find({ collection: 'articles', ...own, depth: 1 })
    for (const { slug, content } of articles) {
      const article = docs.find((d) => d.slug === slug)!
      expect(article).toMatchObject({ title: texts[slug].title, summary: texts[slug].summary, cover: { alt: texts[slug].title }, content: { root: { direction: 'rtl' } } })
      const blocks = article.content!.root.children as unknown as { type: string; children: { text: string }[] }[]
      expect(blocks.map((b) => `${b.type === 'heading' ? '## ' : ''}${b.children[0].text}`)).toEqual(texts[slug].content)
      // The same headings and paragraphs as in English, in the same places.
      expect(texts[slug].content.map((t) => t.startsWith('## '))).toEqual(content.map((t) => t.startsWith('## ')))
    }
  })

  it('uploads the pictures as the admin does: as WebP under random names', async () => {
    const photos = (await (await payload()).find({ collection: 'media', pagination: false })).docs
    const names = photos.flatMap((m) => [m.filename, m.sizes?.card?.filename, m.sizes?.large?.filename]).filter((name): name is string => Boolean(name))

    expect(names.filter((name) => !/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}(-\d+x\d+)?\.webp$/.test(name))).toEqual([])
    expect(photos.every((photo) => photo.alt)).toBe(true)
    // Every stored file is on disk, and nothing else is.
    expect((await readdir(uploadFolder)).sort()).toEqual([...names].sort())
  })

  it('skips everything when it is run again', async () => {
    const again = await runSeeder()

    expect(again.status).toBe(200)
    expect(again.body.done.every((line: string) => line.startsWith('Skipped'))).toBe(true)
    expect(await counts()).toEqual(everything)
  })
})

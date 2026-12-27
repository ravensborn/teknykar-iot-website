// Fills an empty database with the site's first content: the partners from the old site,
// the FAQ and three articles in English, Kurdish and Arabic.
//
// Pictures are uploaded through Payload, so they are converted to WebP and stored under
// UUID names like any picture uploaded in the admin.
//
// Safe to run again: each collection that already has records is skipped,
// and a run that fails changes nothing in the database.
// Run with: npm run seed (see seed/run.mjs)
import path from 'path'
import type { CollectionSlug, Payload, PayloadRequest } from 'payload'
import { commitTransaction, createLocalReq, initTransaction, killTransaction } from 'payload'

import { articles, faq, partners } from './content'
import { translations } from './translations'

// Every save names its language: a save without one uses the language of the save before it.
const languages = ['ku', 'ar'] as const

const text = (value: string) => ({ type: 'text', text: value, format: 0, detail: 0, mode: 'normal', style: '', version: 1 })

/** A rich text value with one paragraph per string; a string that starts with "## " is a heading. */
function richText(blocks: string[], direction: 'ltr' | 'rtl' = 'ltr') {
  const base = { format: '' as const, indent: 0, version: 1, direction }
  return {
    root: {
      type: 'root',
      ...base,
      children: blocks.map((block) =>
        block.startsWith('## ')
          ? { type: 'heading', tag: 'h2', ...base, children: [text(block.slice(3))] }
          : { type: 'paragraph', ...base, textFormat: 0, children: [text(block)] },
      ),
    },
  }
}

const parts: { collection: CollectionSlug; fill: (payload: Payload, req: PayloadRequest) => Promise<number> }[] = [
  {
    collection: 'partners',
    fill: async (payload, req) => {
      for (const [sortOrder, p] of partners.entries()) {
        const logo = await upload(payload, req, `seed/files/partners/${p.logo}`, p.name)
        await payload.create({ collection: 'partners', locale: 'en', data: { ...p, logo, sortOrder }, req })
      }
      return partners.length
    },
  },
  {
    collection: 'faq',
    fill: async (payload, req) => {
      for (const [sortOrder, item] of faq.entries()) {
        const { id } = await payload.create({ collection: 'faq', locale: 'en', data: { ...item, sortOrder }, req })
        for (const locale of languages) await payload.update({ collection: 'faq', id, locale, data: translations[locale].faq[sortOrder], req })
      }
      return faq.length
    },
  },
  {
    collection: 'articles',
    fill: async (payload, req) => {
      for (const a of articles) {
        const cover = await upload(payload, req, `public/images/${a.cover}`, a.title)
        const { id } = await payload.create({ collection: 'articles', locale: 'en', data: { ...a, cover, content: richText(a.content) }, req })
        for (const locale of languages) {
          const { title, summary, content } = translations[locale].articles[a.slug]
          await payload.update({ collection: 'media', id: cover, locale, data: { alt: title }, req })
          await payload.update({ collection: 'articles', id, locale, data: { title, summary, content: richText(content, 'rtl') }, req })
        }
      }
      return articles.length
    },
  },
]

async function upload(payload: Payload, req: PayloadRequest, file: string, alt: string) {
  // The storage plugin remembers the first file on a request and stores it again on later saves,
  // so each upload has its own request, in the same transaction.
  const uploadReq = await createLocalReq({}, payload)
  uploadReq.transactionID = await req.transactionID
  return (await payload.create({ collection: 'media', locale: 'en', data: { alt }, filePath: path.resolve(process.cwd(), file), req: uploadReq })).id
}

/** Fills every collection that is still empty and returns what it did. */
export async function seed(payload: Payload): Promise<string[]> {
  const req = await createLocalReq({}, payload)
  const done: string[] = []

  await initTransaction(req)
  try {
    for (const { collection, fill } of parts) {
      const { totalDocs } = await payload.count({ collection, req })
      done.push(totalDocs ? `Skipped ${collection}: it already has records` : `Created ${await fill(payload, req)} ${collection}`)
    }
    await commitTransaction(req)
  } catch (error) {
    await killTransaction(req)
    throw error
  }
  for (const line of done) payload.logger.info(line)
  return done
}

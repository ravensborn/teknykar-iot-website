// Fills an empty database with the site's first content: the platform packages and partners
// from the old site, the FAQ and three articles.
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

import { articles, faq, packages, partners } from './content'

const text = (value: string) => ({ type: 'text', text: value, format: 0, detail: 0, mode: 'normal', style: '', version: 1 })

/** A rich text value with one paragraph per string; a string that starts with "## " is a heading. */
function richText(blocks: string[]) {
  const base = { format: '' as const, indent: 0, version: 1, direction: 'ltr' as const }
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
    collection: 'packages',
    fill: async (payload, req) => {
      for (const [sortOrder, p] of packages.entries()) {
        await payload.create({ collection: 'packages', data: { ...p, features: p.features.map((f) => ({ text: f })), sortOrder }, req })
      }
      return packages.length
    },
  },
  {
    collection: 'partners',
    fill: async (payload, req) => {
      for (const [sortOrder, p] of partners.entries()) {
        const logo = await upload(payload, req, `seed/files/partners/${p.logo}`, p.name)
        await payload.create({ collection: 'partners', data: { ...p, logo, sortOrder }, req })
      }
      return partners.length
    },
  },
  {
    collection: 'faq',
    fill: async (payload, req) => {
      for (const [sortOrder, item] of faq.entries()) await payload.create({ collection: 'faq', data: { ...item, sortOrder }, req })
      return faq.length
    },
  },
  {
    collection: 'articles',
    fill: async (payload, req) => {
      for (const a of articles) {
        const cover = await upload(payload, req, `public/images/${a.cover}`, a.title)
        await payload.create({ collection: 'articles', data: { ...a, cover, content: richText(a.content) }, req })
      }
      return articles.length
    },
  },
]

async function upload(payload: Payload, req: PayloadRequest, file: string, alt: string) {
  return (await payload.create({ collection: 'media', data: { alt }, filePath: path.resolve(process.cwd(), file), req })).id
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

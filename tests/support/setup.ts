import { beforeEach, vi } from 'vitest'

import { visitor } from './visitor'

// The tests empty every table before each test, so they refuse to start on any
// database that isn't the throwaway one, and never with a storage bucket set.
const database = (() => {
  try {
    return new URL(process.env.DATABASE_URL ?? '').pathname.slice(1)
  } catch {
    return ''
  }
})()
if (!database.endsWith('_test')) {
  throw new Error(`Tests only run on a database whose name ends in _test, not "${database}". Use docker-compose.test.yml.`)
}
if (process.env.S3_BUCKET) throw new Error('Tests must not run with S3_BUCKET set.')

// The contact form reads the visitor's address from the request headers; tests set them through `visitor`.
vi.mock('next/headers', () => ({ headers: async () => new Headers(visitor.headers) }))
// Outside Next.js the texts have no request to come from; this reads the same file for the server parts.
vi.mock('next-intl/server', async () => {
  const [{ createTranslator }, { default: messages }] = await Promise.all([import('next-intl'), import('@/messages/en.json')])
  return { getTranslations: async (namespace?: string) => createTranslator({ locale: 'en', messages, namespace } as never) }
})

beforeEach(() => {
  visitor.reset()
})

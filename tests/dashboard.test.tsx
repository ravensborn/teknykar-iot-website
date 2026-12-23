import type { ServerProps } from 'payload'
import { renderToStaticMarkup } from 'react-dom/server'
import { beforeEach, describe, expect, it } from 'vitest'

import { DashboardSummary } from '@/components/admin/DashboardSummary'
import type { User } from '@/payload-types'

import { createStaff, payload, resetDatabase } from './support/db'

beforeEach(resetDatabase)

const summary = async (user: User | null) => {
  const element = await DashboardSummary({ payload: await payload(), user } as unknown as ServerProps)
  return element && renderToStaticMarkup(element)
}

describe('the admin home summary', () => {
  it('counts the unread messages for an Admin and links to them', async () => {
    const { admin } = await createStaff()
    const p = await payload()
    const count = async () => (await summary(admin))?.match(/>(\d+)<\/div>/)?.[1]
    expect(await count()).toBe('0')

    for (const read of [false, false, true]) await p.create({ collection: 'messages', data: { name: 'Omar', email: 'omar@example.com', message: 'Hello', read } })

    expect(await count()).toBe('2')
    expect(await summary(admin)).toContain('href="/admin/collections/messages?where[read][equals]=false"')
  })

  it('shows nothing to an Editor or without a user', async () => {
    const { editor } = await createStaff()
    expect(await summary(editor)).toBeNull()
    expect(await summary(null)).toBeNull()
  })
})

import type { CollectionSlug } from 'payload'
import { beforeEach, describe, expect, it } from 'vitest'

import { hiddenFromEditors } from '@/access'
import type { User } from '@/payload-types'

import { createArticle, createMedia, createPartner, createProject, createStaff, payload, resetDatabase } from './support/db'

beforeEach(resetDatabase)

/** Options that make the Local API apply the same access rules as the admin and the REST API. */
const as = (user: User | null) => ({ user, overrideAccess: false as const })
const forbidden = { status: 403 }
const invalid = { status: 400 }

let unique = 0
/** The smallest valid record of each content collection. */
const sample: Record<string, () => Promise<Record<string, unknown>> | Record<string, unknown>> = {
  projects: async () => ({ title: 'Cold store', slug: `cold-store-${++unique}`, completedAt: '2026-01-01T00:00:00.000Z', summary: 'Monitoring', cover: (await createMedia()).id }),
  articles: () => ({ title: 'What is LoRaWAN', slug: `lorawan-${++unique}`, publishedAt: '2026-01-01T00:00:00.000Z' }),
  packages: () => ({ name: 'Starter', summary: 'One site' }),
  partners: async () => ({ name: 'Milesight', logo: (await createMedia()).id }),
  faq: () => ({ question: 'How far does it reach?', answer: 'It depends' }),
}

const api = async () => {
  const p = await payload()
  return {
    create: (collection: string, user: User | null, data: Record<string, unknown>) => p.create({ collection: collection as CollectionSlug, data: data as never, ...as(user) }),
    read: (collection: string, user: User | null) => p.find({ collection: collection as CollectionSlug, ...as(user) }),
    update: (collection: string, user: User | null, id: number, data: Record<string, unknown>) => p.update({ collection: collection as CollectionSlug, id, data: data as never, ...as(user) }),
    remove: (collection: string, user: User | null, id: number) => p.delete({ collection: collection as CollectionSlug, id, ...as(user) }),
  }
}

describe.each(['projects', 'articles', 'packages', 'partners', 'faq'])('content: %s', (collection) => {
  it('is read by anyone and changed only by staff, Editors included', async () => {
    const { editor } = await createStaff()
    const { create, read, update, remove } = await api()
    const existing = await create(collection, editor, await sample[collection]())

    expect((await read(collection, null)).docs.map((d) => d.id)).toEqual([existing.id])
    await expect(create(collection, null, await sample[collection]())).rejects.toMatchObject(forbidden)
    await expect(update(collection, null, existing.id, {})).rejects.toMatchObject(forbidden)
    await expect(remove(collection, null, existing.id)).rejects.toMatchObject(forbidden)

    await update(collection, editor, existing.id, {})
    await remove(collection, editor, existing.id)
    expect((await read(collection, null)).docs).toEqual([])
  })

  it('refuses a record that lacks any of its required parts', async () => {
    const { editor } = await createStaff()
    const { create, read } = await api()
    const required = Object.entries(await sample[collection]())

    for (const [field] of required) {
      // The publishing date of an article fills itself in.
      if (field === 'publishedAt') continue
      const rest = Object.fromEntries(required.filter(([name]) => name !== field))
      await expect(create(collection, editor, rest), field).rejects.toMatchObject(invalid)
    }
    expect((await read(collection, editor)).docs).toEqual([])
  })
})

describe.each(['projects', 'articles'])('hidden %s', (collection) => {
  it('are kept from visitors and shown to staff', async () => {
    const { editor } = await createStaff()
    const { create, read } = await api()
    const visible = await create(collection, editor, await sample[collection]())
    const hidden = await create(collection, editor, { ...(await sample[collection]()), hidden: true })

    expect((await read(collection, null)).docs.map((d) => d.id)).toEqual([visible.id])
    await expect((await payload()).findByID({ collection: collection as CollectionSlug, id: hidden.id, ...as(null) })).rejects.toMatchObject({ status: 404 })
    expect((await read(collection, editor)).docs.map((d) => d.id).sort()).toEqual([visible.id, hidden.id].sort())
  })
})

describe('messages', () => {
  it('are read and managed by Admins only, and nobody creates them through the API', async () => {
    const { admin, editor } = await createStaff()
    const { create, read, update, remove } = await api()
    const data = { name: 'Omar', email: 'omar@example.com', message: 'Hello' }
    const message = await (await payload()).create({ collection: 'messages', data })

    for (const user of [null, editor, admin]) await expect(create('messages', user, data)).rejects.toMatchObject(forbidden)
    for (const user of [null, editor]) {
      await expect(read('messages', user)).rejects.toMatchObject(forbidden)
      await expect(update('messages', user, message.id, { read: true })).rejects.toMatchObject(forbidden)
      await expect(remove('messages', user, message.id)).rejects.toMatchObject(forbidden)
    }
    expect((await read('messages', admin)).docs).toMatchObject([data])
    expect(await update('messages', admin, message.id, { read: true })).toMatchObject({ read: true })
    await remove('messages', admin, message.id)
  })
})

describe('staff accounts', () => {
  const newUser = () => ({ name: 'New', email: `new${++unique}@test.example`, password: 'another-password' })

  it('makes the first account an Admin and later accounts Editors unless an Admin says otherwise', async () => {
    const p = await payload()
    const first = await p.create({ collection: 'users', data: { ...newUser(), role: 'editor' } })
    const second = await p.create({ collection: 'users', data: newUser() as never })
    const third = await p.create({ collection: 'users', data: { ...newUser(), role: 'admin' }, ...as(first) })

    expect([first.role, second.role, third.role]).toEqual(['admin', 'editor', 'admin'])
  })

  it('lets only Admins create and delete accounts, and hides accounts from visitors', async () => {
    const { admin, editor } = await createStaff()
    const { create, read, remove } = await api()

    for (const user of [null, editor]) {
      await expect(create('users', user, { ...newUser(), role: 'admin' })).rejects.toMatchObject(forbidden)
      await expect(remove('users', user, admin.id)).rejects.toMatchObject(forbidden)
    }
    await expect(read('users', null)).rejects.toMatchObject(forbidden)
    const created = await create('users', admin, newUser())
    await remove('users', admin, created.id)
  })

  it('lets an Editor change their own name but not their role or someone else’s account', async () => {
    const { admin, editor } = await createStaff()
    const { update } = await api()
    const p = await payload()

    expect(await update('users', editor, editor.id, { name: 'Renamed', role: 'admin' })).toMatchObject({ name: 'Renamed', role: 'editor' })
    expect((await p.findByID({ collection: 'users', id: editor.id })).role).toBe('editor')

    await expect(update('users', editor, admin.id, { name: 'Hacked' })).rejects.toMatchObject(forbidden)
    await expect(update('users', null, editor.id, { name: 'Hacked' })).rejects.toMatchObject(forbidden)
    expect((await p.findByID({ collection: 'users', id: admin.id })).name).toBe('Admin')
  })

  it('lets an Admin change anyone’s role', async () => {
    const { admin, editor } = await createStaff()
    expect(await (await api()).update('users', admin, editor.id, { role: 'admin' })).toMatchObject({ role: 'admin' })
  })
})

describe('the admin menu', () => {
  it('hides only the messages from Editors and nothing from Admins', async () => {
    const { admin, editor } = await createStaff()
    const { collections } = (await payload()).config
    const hiddenFrom = (user: User) =>
      collections
        .filter((c) => (typeof c.admin?.hidden === 'function' ? c.admin.hidden({ user } as never) : c.admin?.hidden))
        .map((c) => c.slug)
        .filter((slug) => !slug.startsWith('payload-'))

    expect(hiddenFrom(editor)).toEqual(['messages'])
    expect(hiddenFrom(admin)).toEqual([])
    expect(hiddenFromEditors({ user: null })).toBe(true)
  })
})

describe('field rules', () => {
  it.each(['Has Space', 'UPPER', 'trailing-', '-leading', 'double--dash', 'ünï', 'a/b', ''])('refuses the address "%s"', async (slug) => {
    await expect(createArticle({ slug })).rejects.toMatchObject(invalid)
    await expect(createProject({ slug })).rejects.toMatchObject(invalid)
  })

  it.each(['lorawan', 'cold-store-2', '4g-routers'])('accepts the address "%s", once per collection', async (slug) => {
    expect((await createArticle({ slug })).slug).toBe(slug)
    expect((await createProject({ slug })).slug).toBe(slug)
    await expect(createArticle({ slug })).rejects.toMatchObject(invalid)
    await expect(createProject({ slug })).rejects.toMatchObject(invalid)
  })

  it('dates a new article today when no date is given, and publishes it', async () => {
    const article = await (await payload()).create({ collection: 'articles', data: { title: 'News', slug: 'news' } as never })

    expect(Math.abs(Date.now() - new Date(article.publishedAt).getTime())).toBeLessThan(60_000)
    expect(article.hidden).toBe(false)
  })

  it('takes a summary of up to 300 characters', async () => {
    expect((await createArticle({ summary: 's'.repeat(300) })).summary).toHaveLength(300)
    await expect(createArticle({ summary: 's'.repeat(301) })).rejects.toMatchObject(invalid)
    await expect(createProject({ summary: 's'.repeat(301) })).rejects.toMatchObject(invalid)
  })

  it('takes a package without a price or with a price of 0 or more, and refuses a negative one', async () => {
    const p = await payload()
    const add = (monthlyPrice?: number) => p.create({ collection: 'packages', data: { name: 'Starter', summary: 'One site', monthlyPrice } })

    expect((await add()).monthlyPrice ?? null).toBeNull()
    expect((await add(0)).monthlyPrice).toBe(0)
    expect((await add(99.99)).monthlyPrice).toBe(99.99)
    await expect(add(-0.01)).rejects.toMatchObject(invalid)
  })

  it('takes only web addresses as a partner’s website, or none', async () => {
    for (const website of ['https://milesight.com/', 'http://www.netvox.com.tw', '', undefined]) await createPartner({ website })
    for (const website of ['milesight.com', 'javascript:alert(1)', 'ftp://milesight.com', 'https://', 'https://mile sight.com', ' https://milesight.com']) {
      await expect(createPartner({ website }), website).rejects.toMatchObject(invalid)
    }
  })

  it('lists packages, partners and FAQ by their sort order', async () => {
    const p = await payload()
    for (const sortOrder of [2, 0, 1]) {
      await p.create({ collection: 'packages', data: { name: `${sortOrder}`, summary: 's', sortOrder } })
      await createPartner({ name: `${sortOrder}`, sortOrder })
      await p.create({ collection: 'faq', data: { question: `${sortOrder}`, answer: 'a', sortOrder } })
    }

    expect((await p.find({ collection: 'packages' })).docs.map((d) => d.name)).toEqual(['0', '1', '2'])
    expect((await p.find({ collection: 'partners' })).docs.map((d) => d.name)).toEqual(['0', '1', '2'])
    expect((await p.find({ collection: 'faq' })).docs.map((d) => d.question)).toEqual(['0', '1', '2'])
  })
})

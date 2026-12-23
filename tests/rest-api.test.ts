import { beforeEach, describe, expect, it } from 'vitest'

import { call, login } from './support/api'
import { createArticle, createProject, createStaff, payload, resetDatabase } from './support/db'

beforeEach(resetDatabase)

describe('the public REST API, without signing in', () => {
  it('lists published articles and projects and never reveals hidden ones', async () => {
    const shown = { articles: await createArticle(), projects: await createProject() }
    const hidden = { articles: await createArticle({ title: 'Secret', hidden: true }), projects: await createProject({ title: 'Secret', hidden: true }) }

    for (const collection of ['articles', 'projects'] as const) {
      const list = await call('GET', `/${collection}`)
      expect(list.status).toBe(200)
      expect(list.body.docs.map((d: { id: number }) => d.id)).toEqual([shown[collection].id])
      expect((await call('GET', `/${collection}/${hidden[collection].id}`)).status).toBe(404)
      // Filters that name the hidden record still do not reveal it.
      expect((await call('GET', `/${collection}?where[hidden][equals]=true`)).body.docs).toEqual([])
      expect((await call('GET', `/${collection}?where[or][0][title][equals]=Secret`)).body.docs).toEqual([])
      expect((await call('GET', `/${collection}/count`)).body.totalDocs).toBe(1)
    }
  })

  it('does not show messages or staff', async () => {
    await createStaff()
    await (await payload()).create({ collection: 'messages', data: { name: 'Omar', email: 'omar@example.com', message: 'Hello' } })

    for (const path of ['/messages', '/messages/1', '/messages/count', '/users', '/users/1']) {
      const response = await call('GET', path)
      expect([path, response.status]).toEqual([path, 403])
      expect(JSON.stringify(response.body)).not.toMatch(/omar@example|test\.example/)
    }
  })

  it('refuses to create, change or delete anything', async () => {
    const article = await createArticle({ title: 'Original' })

    const attempts = await Promise.all([
      call('POST', '/messages', { body: { name: 'x', email: 'x@example.com', message: 'spam' } }),
      call('POST', '/articles', { body: { title: 'Spam', slug: 'spam' } }),
      call('POST', '/packages', { body: { name: 'Free', summary: 'Free', monthlyPrice: 0 } }),
      call('PATCH', `/articles/${article.id}`, { body: { title: 'Defaced' } }),
      call('PATCH', '/articles?where[id][exists]=true', { body: { title: 'Defaced' } }),
      call('DELETE', `/articles/${article.id}`),
    ])

    expect(attempts.map((a) => a.status)).toEqual([403, 403, 403, 403, 403, 403])
    const p = await payload()
    expect((await p.find({ collection: 'articles' })).docs).toMatchObject([{ title: 'Original' }])
    expect((await p.count({ collection: 'messages' })).totalDocs).toBe(0)
  })
})

describe('staff accounts over the REST API', () => {
  const account = { name: 'Yad', email: 'yad@test.example', password: 'a-long-password' }

  it('lets the first visitor register as Admin on an empty site, and nobody after that', async () => {
    const first = await call('POST', '/users/first-register', { body: account })
    expect(first.status).toBe(200)
    expect(first.body.user).toMatchObject({ email: account.email, role: 'admin' })

    const second = await call('POST', '/users/first-register', { body: { ...account, email: 'intruder@test.example' } })
    const direct = await call('POST', '/users', { body: { ...account, email: 'intruder@test.example', role: 'admin' } })
    expect([second.status, direct.status]).toEqual([403, 403])
    expect((await (await payload()).count({ collection: 'users' })).totalDocs).toBe(1)
  })

  it('refuses a wrong password and does not send the password hash to a signed-in user', async () => {
    const { editor } = await createStaff()

    expect((await call('POST', '/users/login', { body: { email: editor.email, password: 'wrong' } })).status).toBe(401)
    const me = await call('GET', '/users/me', { token: await login(editor.email, 'test-password-2') })
    expect(me.body.user).toMatchObject({ id: editor.id, role: 'editor' })
    expect(JSON.stringify(me.body)).not.toMatch(/"(hash|salt|password)"/)
  })

  it('lets an Editor manage articles but not make themselves Admin or read messages', async () => {
    const { editor } = await createStaff()
    const article = await createArticle()
    const token = await login(editor.email, 'test-password-2')

    expect((await call('PATCH', `/articles/${article.id}`, { body: { title: 'Better' }, token })).body.doc).toMatchObject({ title: 'Better' })
    await call('PATCH', `/users/${editor.id}`, { body: { role: 'admin' }, token })
    expect((await (await payload()).findByID({ collection: 'users', id: editor.id })).role).toBe('editor')
    expect((await call('GET', '/messages', { token })).status).toBe(403)
  })

  it('lets an Admin read messages', async () => {
    const { admin } = await createStaff()
    expect((await call('GET', '/messages', { token: await login(admin.email, 'test-password-1') })).status).toBe(200)
  })
})

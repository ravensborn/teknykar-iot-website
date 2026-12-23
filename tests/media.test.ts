import { existsSync } from 'fs'
import { readdir, writeFile } from 'fs/promises'
import path from 'path'
import sharp from 'sharp'
import { beforeEach, describe, expect, it } from 'vitest'

import { call, login, request } from './support/api'
import { createArticle, createMedia, createPartner, createProject, createStaff, payload, picture, resetDatabase, uploadFolder } from './support/db'

beforeEach(resetDatabase)

const uuidName = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.webp$/
const file = (name: string, mimetype: string, text: string) => ({ data: Buffer.from(text), mimetype, name, size: Buffer.byteLength(text) })
const svg = (inside: string) => file('logo.svg', 'image/svg+xml', `<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10">${inside}</svg>`)

const filesOnDisk = async () => (await readdir(uploadFolder).catch(() => [])).sort()
/** What a stored image file really is, whatever its name says. */
const stored = async (filename: string) => {
  const { format, width, height } = await sharp(path.join(uploadFolder, filename)).metadata()
  return { format, width, height }
}

describe('uploading a photo', () => {
  it('stores it as WebP under a random name, scaled down to 2000 px, with card and large versions', async () => {
    const photo = await createMedia('A sensor', await picture('My Holiday Photo.JPG', 3000, 1500, 'jpeg'))

    expect(photo.filename).toMatch(uuidName)
    expect(photo).toMatchObject({ mimeType: 'image/webp', width: 2000, height: 1000, url: `/api/media/file/${photo.filename}`, prefix: 'teknykar-iot/media' })
    const id = photo.filename!.replace('.webp', '')
    expect(photo.sizes?.card).toMatchObject({ width: 640, height: 320, url: `/api/media/file/${id}-640x320.webp` })
    expect(photo.sizes?.large).toMatchObject({ width: 1600, height: 800, url: `/api/media/file/${id}-1600x800.webp` })

    // The files on disk are what the record says, and nothing keeps the original name or format.
    expect(await filesOnDisk()).toEqual([`${id}-1600x800.webp`, `${id}-640x320.webp`, `${id}.webp`])
    expect(await stored(photo.filename!)).toEqual({ format: 'webp', width: 2000, height: 1000 })
    expect(await stored(`${id}-640x320.webp`)).toEqual({ format: 'webp', width: 640, height: 320 })
  })

  it('scales a tall photo by its height', async () => {
    const photo = await createMedia('A tower', await picture('tower.png', 1000, 4000))
    expect(await stored(photo.filename!)).toEqual({ format: 'webp', width: 500, height: 2000 })
  })

  it('converts a small photo without enlarging it or making larger versions', async () => {
    const photo = await createMedia('An icon', await picture('icon.png', 300, 200))

    expect(photo).toMatchObject({ width: 300, height: 200, mimeType: 'image/webp' })
    expect(await filesOnDisk()).toEqual([photo.filename])
  })

  it('gives the same file a different name each time, so one upload never replaces another', async () => {
    const same = await picture()
    const [first, second] = [await createMedia('One', same), await createMedia('Two', same)]

    expect(second.filename).not.toBe(first.filename)
    expect(await filesOnDisk()).toEqual([first.filename, second.filename].sort())
  })

  it('never writes into the site’s own media folder', async () => {
    const photo = await createMedia()

    expect(path.resolve(uploadFolder).startsWith(process.cwd())).toBe(false)
    expect(existsSync(path.join(process.cwd(), 'media', photo.filename!))).toBe(false)
  })

  it('refuses a missing description, a missing file and anything that is not an image, and keeps nothing', async () => {
    const p = await payload()
    const refused = { status: 400 }

    await expect(p.create({ collection: 'media', data: {} as never, file: await picture() })).rejects.toMatchObject(refused)
    await expect(p.create({ collection: 'media', data: { alt: 'No file' } })).rejects.toMatchObject(refused)
    await expect(createMedia('Document', file('a.pdf', 'application/pdf', '%PDF-1.4\n%%EOF\n'))).rejects.toMatchObject(refused)
    await expect(createMedia('Disguised', file('photo.png', 'image/png', '%PDF-1.4\n%%EOF\n'))).rejects.toMatchObject(refused)

    expect((await p.count({ collection: 'media' })).totalDocs).toBe(0)
    expect(await filesOnDisk()).toEqual([])
  })

  it('takes an SVG logo as it is, refuses one that carries a script, and tells browsers to run none', async () => {
    const logo = await createMedia('Logo', svg('<rect width="5" height="5"/>'))
    expect(logo).toMatchObject({ mimeType: 'image/svg+xml', filename: expect.stringMatching(/^[0-9a-f-]{36}\.svg$/) })
    expect((await request('GET', `/media/file/${logo.filename}`)).headers.get('content-security-policy')).toContain("script-src 'none'")

    await expect(createMedia('Logo', svg('<script>alert(1)</script>'))).rejects.toMatchObject({ status: 400 })
    expect(await filesOnDisk()).toEqual([logo.filename])
  })
})

describe('changing and deleting a photo', () => {
  it('stores a replacement under a new random name and removes the old files', async () => {
    const before = await createMedia('Old', await picture('old.png', 3000, 1500))

    const after = await (await payload()).update({ collection: 'media', id: before.id, data: {}, file: await picture('new.png', 300, 200) })

    expect(after.filename).toMatch(uuidName)
    expect(after.filename).not.toBe(before.filename)
    expect(await filesOnDisk()).toEqual([after.filename])
  })

  it('keeps the file and its name when only the description changes', async () => {
    const before = await createMedia()
    const after = await (await payload()).update({ collection: 'media', id: before.id, data: { alt: 'A better description' } })

    expect(after).toMatchObject({ alt: 'A better description', filename: before.filename })
    expect(await filesOnDisk()).toEqual([before.filename])
  })

  it('deletes every size of an unused photo and nothing else', async () => {
    const kept = await createMedia()
    const photo = await createMedia('Large', await picture('large.png', 3000, 1500))

    await (await payload()).delete({ collection: 'media', id: photo.id })

    expect(await filesOnDisk()).toEqual([kept.filename])
  })
})

describe('deleting a photo that is in use', () => {
  // Payload erases the files before the record, so a refusal that comes too late leaves a broken picture on the site.
  it.each([
    ['project', async (id: number) => createProject({ title: 'Erbil cold store', cover: id }), 'Erbil cold store'],
    ['partner', async (id: number) => createPartner({ name: 'Milesight', logo: id }), 'Milesight'],
  ])('is refused while a %s shows it, says which one, and keeps the file', async (_kind, use, name) => {
    const { editor } = await createStaff()
    const token = await login(editor.email, 'test-password-2')
    const photo = await createMedia()
    await use(photo.id)

    const refused = await call('DELETE', `/media/${photo.id}`, { token })

    expect(refused.status).toBe(409)
    expect(refused.body.errors[0].message).toContain(name)
    expect((await request('GET', `/media/file/${photo.filename}`)).status).toBe(200)
  })

  it('deletes the unused photos of a selection and keeps the one in use', async () => {
    const { editor } = await createStaff()
    const [used, unused] = [await createMedia(), await createMedia()]
    await createPartner({ logo: used.id })

    await call('DELETE', `/media?where[id][in]=${used.id},${unused.id}`, { token: await login(editor.email, 'test-password-2') })

    expect((await (await payload()).find({ collection: 'media' })).docs.map((d) => d.id)).toEqual([used.id])
    expect(await filesOnDisk()).toEqual([used.filename])
  })

  it('works once the project has another cover', async () => {
    const [before, after] = [await createMedia(), await createMedia()]
    const project = await createProject({ cover: before.id })
    const p = await payload()

    await p.update({ collection: 'projects', id: project.id, data: { cover: after.id } })
    await p.delete({ collection: 'media', id: before.id })

    expect(await filesOnDisk()).toEqual([after.filename])
  })

  it('is allowed for the optional cover of an article, which then has none', async () => {
    const photo = await createMedia()
    const article = await createArticle({ cover: photo.id })
    const p = await payload()

    await p.delete({ collection: 'media', id: photo.id })

    expect((await p.findByID({ collection: 'articles', id: article.id })).cover ?? null).toBeNull()
  })
})

describe('who can upload', () => {
  it('lets Editors upload through the REST API, as the admin does, and refuses visitors', async () => {
    const { editor } = await createStaff()
    const { data } = await picture('From The Admin.png', 2400, 1200)
    const form = () => {
      const body = new FormData()
      body.set('file', new File([new Uint8Array(data)], 'From The Admin.png', { type: 'image/png' }))
      body.set('_payload', JSON.stringify({ alt: 'From the admin' }))
      return body
    }

    expect((await call('POST', '/media', { body: form() })).status).toBe(403)
    expect(await filesOnDisk()).toEqual([])

    const token = await login(editor.email, 'test-password-2')
    const created = await call('POST', '/media', { body: form(), token })
    expect(created.status).toBe(201)
    expect(created.body.doc).toMatchObject({ filename: expect.stringMatching(uuidName), mimeType: 'image/webp', width: 2000, height: 1000, alt: 'From the admin' })

    expect((await call('DELETE', `/media/${created.body.doc.id}`)).status).toBe(403)
    expect((await call('PATCH', `/media/${created.body.doc.id}`, { body: { alt: 'Defaced' } })).status).toBe(403)
    expect((await call('DELETE', `/media/${created.body.doc.id}`, { token })).status).toBe(200)
  })
})

describe('serving uploaded files', () => {
  it('gives anyone a photo and its smaller versions at the address on the record', async () => {
    const photo = await createMedia('Large', await picture('large.png', 3000, 1500))

    for (const url of [photo.url!, photo.sizes!.card!.url!, photo.sizes!.large!.url!]) {
      const response = await request('GET', url.replace('/api', ''))
      expect(response.status).toBe(200)
      expect(response.headers.get('content-type')).toBe('image/webp')
      expect((await sharp(Buffer.from(await response.arrayBuffer())).metadata()).format).toBe('webp')
    }
  })

  it('does not reach files outside the upload folder', async () => {
    await createMedia()
    // A real file next door, which a careless file route would hand out through the media address.
    const outside = path.join(path.dirname(uploadFolder), 'outside.txt')
    await writeFile(outside, 'private text')

    for (const name of ['..%2Foutside.txt', encodeURIComponent(outside), '..%2F..%2F..%2Fapp%2Fpackage.json']) {
      const response = await request('GET', `/media/file/${name}`)
      expect(response.status, name).toBeGreaterThanOrEqual(400)
      expect(await response.text()).not.toMatch(/private text|"dependencies"/)
    }
  })
})

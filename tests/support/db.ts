import { sql } from '@payloadcms/db-postgres'
import { rm } from 'fs/promises'
import os from 'os'
import path from 'path'
import sharp from 'sharp'

import { getPayloadClient } from '@/lib/data'
import type { Article, Partner, Project, User } from '@/payload-types'

/** Where uploaded pictures go during tests: outside the checkout, so the dev site's media/ is never touched. */
export const uploadFolder = path.join(os.tmpdir(), 'teknykar-iot-test-uploads', 'media')

export async function payload() {
  const p = await getPayloadClient()
  p.collections.media.config.upload.staticDir = uploadFolder
  return p
}

/** Empties every table and the upload folder. The setup file has already checked this is the throwaway test database. */
export async function resetDatabase() {
  const db = (await payload()).db.drizzle
  const { rows } = await db.execute(sql`select tablename from pg_tables where schemaname = 'public' and tablename <> 'payload_migrations'`)
  const tables = rows.map((r) => `"${r.tablename}"`).join(', ')
  if (tables) await db.execute(sql.raw(`truncate ${tables} restart identity cascade`))
  await rm(uploadFolder, { recursive: true, force: true })
}

let serial = 0
const next = () => (serial += 1)

/** An Admin and an Editor. The Admin is created first because the first account always becomes an Admin. */
export async function createStaff(): Promise<{ admin: User; editor: User }> {
  const p = await payload()
  const admin = await p.create({ collection: 'users', data: { name: 'Admin', email: `admin${next()}@test.example`, password: 'test-password-1', role: 'admin' } })
  const editor = await p.create({ collection: 'users', data: { name: 'Editor', email: `editor${next()}@test.example`, password: 'test-password-2', role: 'editor' } })
  return { admin, editor }
}

/** A plain-coloured picture of the given size, as an upload. */
export async function picture(name = 'sensor.png', width = 60, height = 40, format: 'jpeg' | 'png' = 'png') {
  const data = await sharp({ create: { width, height, channels: 3, background: { r: 200, g: 30, b: 30 } } })[format]().toBuffer()
  return { data, mimetype: `image/${format}`, name, size: data.length }
}

export async function createMedia(alt = 'A sensor', file?: Awaited<ReturnType<typeof picture>>) {
  return (await payload()).create({ collection: 'media', data: { alt }, file: file ?? (await picture()) })
}

export async function createArticle(data: Partial<Article> = {}) {
  const n = next()
  return (await payload()).create({ collection: 'articles', data: { title: `Article ${n}`, slug: `article-${n}`, publishedAt: '2026-01-01T09:00:00.000Z', ...data } })
}

export async function createProject(data: Partial<Project> = {}) {
  const n = next()
  const cover = data.cover ?? (await createMedia()).id
  return (await payload()).create({
    collection: 'projects',
    data: { title: `Project ${n}`, slug: `project-${n}`, completedAt: '2026-01-01T09:00:00.000Z', summary: `Summary ${n}`, ...data, cover },
  })
}

export async function createPartner(data: Partial<Partner> = {}) {
  const logo = data.logo ?? (await createMedia()).id
  return (await payload()).create({ collection: 'partners', data: { name: `Partner ${next()}`, ...data, logo } })
}

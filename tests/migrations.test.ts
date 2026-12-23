import { drizzle } from '@payloadcms/db-postgres/drizzle/node-postgres'
import { readdirSync, readFileSync } from 'fs'
import path from 'path'
import type { PayloadRequest } from 'payload'
import { afterAll, describe, expect, it } from 'vitest'

import { getPayloadClient as payload } from '@/lib/data'
import { migrations } from '@/migrations'

// Development builds its tables straight from the collections. Production builds them only
// from the migrations in src/migrations, so a collection change without a migration works
// on the laptop and breaks the live site.
const newMigration = 'docker compose -f docker-compose.test.yml run --rm test npx payload migrate:create <name>'

const folder = path.resolve(process.cwd(), 'src/migrations')
const files = (extension: string) => readdirSync(folder).filter((file) => file.endsWith(extension) && file !== 'index.ts').map((file) => file.replace(extension, '')).sort()

// A second throwaway database next to the test database, built only from the migrations.
const migratedName = 'teknykar_migrations_test'
type Pool = { query: (text: string) => Promise<{ rows: Record<string, unknown>[] }>; end: () => Promise<void> }
let migrated: Pool | undefined
// A third one, with content from before the site had languages.
const contentName = 'teknykar_content_test'
let withContent: Pool | undefined

afterAll(async () => {
  await migrated?.end()
  await withContent?.end()
  await ((await payload()).db.pool as Pool).query(`drop database if exists ${contentName}`)
  await ((await payload()).db.pool as Pool).query(`drop database if exists ${migratedName}`)
})

describe('the production migrations', () => {
  it('are all listed, oldest first, each with the snapshot the next migration is compared to', () => {
    expect(migrations.length).toBeGreaterThan(0)
    expect(migrations.map((m) => m.name)).toEqual(files('.ts'))
    expect(files('.json')).toEqual(files('.ts'))
  })

  it(`describe the collections as they are now. If this fails, run: ${newMigration}`, async () => {
    const adapter = (await payload()).db
    const { generateDrizzleJson, generateMigration } = adapter.requireDrizzleKit()
    const latest = JSON.parse(readFileSync(path.join(folder, `${files('.json').at(-1)}.json`), 'utf8'))

    const missing = await generateMigration(latest, await generateDrizzleJson(adapter.schema))

    expect(missing).toEqual([])
  })

  it('build the same tables, columns, indexes and links on an empty database as development has', async () => {
    const p = await payload()
    const pushed = p.db.pool as Pool
    await pushed.query(`drop database if exists ${migratedName}`)
    await pushed.query(`create database ${migratedName}`)
    const url = new URL(process.env.DATABASE_URL!)
    url.pathname = `/${migratedName}`
    const pool = new p.db.pg!.Pool({ connectionString: url.toString() })
    migrated = pool as unknown as Pool

    const db = drizzle({ client: pool })
    for (const migration of migrations) await migration.up({ db, payload: p, req: {} as PayloadRequest } as never)

    const shape = {
      columns: `select table_name, column_name, udt_name, is_nullable, column_default from information_schema.columns where table_schema = 'public' order by table_name, column_name`,
      indexes: `select tablename, indexname, indexdef from pg_indexes where schemaname = 'public' order by indexname`,
      links: `select conrelid::regclass::text as "table", conname, pg_get_constraintdef(oid) as definition from pg_constraint where connamespace = 'public'::regnamespace order by conname`,
      choices: `select t.typname, e.enumlabel from pg_enum e join pg_type t on t.oid = e.enumtypid order by t.typname, e.enumsortorder`,
    }
    for (const [what, query] of Object.entries(shape)) {
      const [fromMigrations, fromCollections] = await Promise.all([migrated.query(query), pushed.query(query)])
      expect(fromCollections.rows.length, what).toBeGreaterThan(0)
      expect(fromMigrations.rows, what).toEqual(fromCollections.rows)
    }
    const tables = (await migrated.query(`select tablename from pg_tables where schemaname = 'public'`)).rows.map((row) => row.tablename)
    expect(tables).toEqual(expect.arrayContaining(['projects', 'articles', 'partners', 'faq', 'messages', 'media', 'users']))
  })

  it('keep the texts from before the site had languages as the English ones', async () => {
    const p = await payload()
    const main = p.db.pool as Pool
    await main.query(`drop database if exists ${contentName}`)
    await main.query(`create database ${contentName}`)
    const url = new URL(process.env.DATABASE_URL!)
    url.pathname = `/${contentName}`
    const pool = new p.db.pg!.Pool({ connectionString: url.toString() })
    withContent = pool as unknown as Pool
    const db = drizzle({ client: pool })
    const run = (list: typeof migrations) => list.reduce((before, m) => before.then(() => m.up({ db, payload: p, req: {} as PayloadRequest } as never)), Promise.resolve())
    const languages = migrations.findIndex((m) => m.name.endsWith('_languages'))

    await run(migrations.slice(0, languages))
    await withContent.query(`
      insert into media (id, alt) values (7, 'A cold store');
      insert into articles (id, slug, published_at, title, summary, content, seo_title) values (3, 'news', now(), 'News', 'Short', '{"root":1}', 'SEO');
      insert into projects (id, slug, completed_at, cover_id, title, summary, client, location, seo_description) values (5, 'store', now(), 7, 'Store', 'Cold', 'Zagros', 'Erbil', 'About');
      insert into faq (id, question, answer) values (9, 'Why?', 'Because')`)
    await run(migrations.slice(languages))

    const rows = async (table: string) => (await withContent!.query(`select * from ${table}_locales`)).rows
    expect(await rows('media')).toMatchObject([{ _parent_id: 7, _locale: 'en', alt: 'A cold store' }])
    expect(await rows('articles')).toMatchObject([{ _parent_id: 3, _locale: 'en', title: 'News', summary: 'Short', content: { root: 1 }, seo_title: 'SEO' }])
    expect(await rows('projects')).toMatchObject([{ _parent_id: 5, _locale: 'en', title: 'Store', summary: 'Cold', client: 'Zagros', location: 'Erbil', seo_description: 'About' }])
    expect(await rows('faq')).toMatchObject([{ _parent_id: 9, _locale: 'en', question: 'Why?', answer: 'Because' }])
  })
})

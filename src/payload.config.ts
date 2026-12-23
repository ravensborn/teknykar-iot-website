import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor, LinkFeature } from '@payloadcms/richtext-lexical'
import { s3Storage } from '@payloadcms/storage-s3'
import path from 'path'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import { seedEndpoint } from '../seed/endpoint'
import { migrations } from './migrations'
import { storagePrefix } from './storage'

import { Articles, Projects } from './collections/Articles'
import { Faq, Messages, Partners } from './collections/Content'
import { Media } from './collections/Media'
import { Users } from './collections/Users'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
    meta: { titleSuffix: ' | Teknykar IoT Admin' },
    components: {
      beforeDashboard: ['@/components/admin/DashboardSummary#DashboardSummary'],
    },
  },
  // Staff pick the language at the top of the admin. A text without a translation shows in English on the site.
  localization: {
    locales: [
      { code: 'en', label: 'English' },
      { code: 'ku', label: 'Kurdish', rtl: true, fallbackLocale: 'en' },
      { code: 'ar', label: 'Arabic', rtl: true, fallbackLocale: 'en' },
    ],
    defaultLocale: 'en',
    fallback: true,
  },
  collections: [Messages, Projects, Articles, Partners, Faq, Media, Users],
  endpoints: [seedEndpoint],
  editor: lexicalEditor({
    features: ({ defaultFeatures }) => [
      ...defaultFeatures.filter((f) => f.key !== 'link'),
      // Only these have a page to link to.
      LinkFeature({ enabledCollections: ['articles', 'projects'] }),
    ],
  }),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URL || '',
    },
    // Production builds create and update their tables from these migrations;
    // dev keeps using schema push.
    prodMigrations: migrations,
  }),
  sharp,
  plugins: [
    // Uploaded images go to S3-compatible storage when S3_BUCKET is set, e.g. in production.
    // Without it they stay on the local disk under media/.
    // The site still serves every file from /api/media/file/<name>, so URLs don't change.
    s3Storage({
      enabled: Boolean(process.env.S3_BUCKET),
      alwaysInsertFields: true,
      collections: { media: { prefix: storagePrefix.media } },
      bucket: process.env.S3_BUCKET || '',
      config: {
        endpoint: process.env.S3_ENDPOINT || undefined,
        region: process.env.S3_REGION || 'auto',
        forcePathStyle: process.env.S3_FORCE_PATH_STYLE === 'true',
        credentials: {
          accessKeyId: process.env.S3_ACCESS_KEY_ID || '',
          secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || '',
        },
      },
    }),
  ],
})

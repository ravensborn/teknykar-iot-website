import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'
import createNextIntlPlugin from 'next-intl/plugin'
import path from 'path'
import { fileURLToPath } from 'url'

import { legacyRedirects } from './src/lib/legacyRedirects'

const __filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(__filename)

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts')

const nextConfig: NextConfig = {
  output: 'standalone',
  // Legal page text is read from files at request time; ship them with the server.
  outputFileTracingIncludes: { '/**': ['./src/content/**'] },
  images: {
    localPatterns: [{ pathname: '/api/media/file/**' }, { pathname: '/images/**' }],
  },
  redirects: async () => [
    // Browsers ask for this address on their own.
    { source: '/favicon.ico', destination: '/favicon/favicon.ico', statusCode: 301 },
    ...Object.entries(legacyRedirects).map(([source, destination]) => ({ source, destination, statusCode: 301 as const })),
  ],
  rewrites: async () => ({
    beforeFiles: [],
    // A missing file such as /old.php skips src/proxy.ts, so its name would be taken for a language. Real files and pages come first.
    afterFiles: [{ source: '/:path((?!api/|admin|_next/).*\\..*)', destination: '/en/:path' }],
    fallback: [],
  }),
  turbopack: {
    root: path.resolve(dirname),
  },
}

export default withPayload(withNextIntl(nextConfig), { devBundleServerPackages: false })

import type { MetadataRoute } from 'next'

import { site } from '@/lib/site'

// Built on each request, so the sitemap address comes from the running server's SITE_URL
// and not from the build, where SITE_URL isn't set.
export const dynamic = 'force-dynamic'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        // Uploaded images are served from /api/media/file; search engines and link previews must reach them.
        allow: ['/', '/api/media/file/'],
        disallow: ['/admin', '/api/'],
      },
    ],
    sitemap: `${site.url}/sitemap.xml`,
  }
}

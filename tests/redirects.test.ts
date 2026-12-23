import { getRewrittenUrl, unstable_getResponseFromNextConfig as respond } from 'next/experimental/testing/server'
import { beforeAll, describe, expect, it } from 'vitest'

import sitemap from '@/app/sitemap'

import nextConfig from '../next.config'
import { resetDatabase } from './support/db'

beforeAll(resetDatabase)

const site = 'https://test.example'
const visit = async (path: string) => {
  const response = await respond({ url: `${site}${path}`, nextConfig: nextConfig as never })
  return { status: response.status, to: response.headers.get('location')?.replace(site, '') ?? null }
}

// Every address of the old Laravel site: its routes/web.php and its public/sitemap.xml.
const oldAddresses: [string, string][] = [
  ['/contact-us', '/contact'],
  ['/privacy-and-policy', '/privacy'],
  ['/terms-and-conditions', '/terms'],
  ['/iot-platform/teknykar-lns', '/platform/lns'],
  ['/iot-platform/teknykar-platform', '/platform'],
  ['/services/connection', '/services/connectivity'],
  ['/services/lns', '/platform/lns'],
  ['/services/mobile-application', '/platform#apps'],
  ['/services/web-application', '/platform#apps'],
  ['/services/iot-sensors', '/services/sensors'],
  ['/services/iot-development', '/services/development'],
  ...['/differences', '/services'].flatMap((folder): [string, string][] => [
    [`${folder}/business-growth`, '/why-iot#growth'],
    [`${folder}/sustainability`, '/why-iot#sustainability'],
    [`${folder}/performance`, '/why-iot#performance'],
    [`${folder}/advanced-analytics`, '/why-iot#analytics'],
    [`${folder}/customer-insights`, '/why-iot#customers'],
    [`${folder}/organization`, '/why-iot#operations'],
  ]),
]

describe('addresses of the old site', () => {
  it.each(oldAddresses)('%s moves permanently to %s', async (from, to) => {
    expect(await visit(from)).toEqual({ status: 301, to })
  })

  it('lead to pages of the new site', async () => {
    const pages = (await sitemap()).map((entry) => new URL(entry.url).pathname)
    // pages.test.tsx checks the parts of a page, such as #apps.
    for (const [, to] of oldAddresses) expect(pages).toContain(to.split('#')[0])
  })

  it('never catch a page of the new site', async () => {
    for (const { url } of await sitemap()) {
      const path = new URL(url).pathname
      expect([path, (await visit(path)).to]).toEqual([path, null])
    }
  })
})

describe('an address with a dot and no file', () => {
  const shown = async (path: string) => getRewrittenUrl(await respond({ url: `${site}${path}`, nextConfig: nextConfig as never }))?.replace(site, '') ?? null

  // Such an address skips src/proxy.ts. Without this, "old.php" would be taken for a language.
  it('shows the English not-found page', async () => {
    expect(await shown('/old.php')).toBe('/en/old.php')
    expect(await shown('/ku/old.pdf')).toBe('/en/ku/old.pdf')
  })

  it('leaves uploaded pictures and the admin alone', async () => {
    for (const path of ['/api/media/file/a.webp', '/admin/a.js', '/ku/about']) expect([path, await shown(path)]).toEqual([path, null])
  })
})

import type { Metadata, Viewport } from 'next'
import { NextIntlClientProvider } from 'next-intl'
import { getMessages, getTranslations } from 'next-intl/server'
import { IBM_Plex_Sans, Outfit } from 'next/font/google'
import type { ReactNode } from 'react'

import { SiteFooter } from '@/components/SiteFooter'
import { SiteHeader } from '@/components/SiteHeader'
import { publishedLists } from '@/lib/data'
import { site } from '@/lib/site'

import './globals.css'

const plex = IBM_Plex_Sans({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--font-plex' })
// The logo's font.
const outfit = Outfit({ subsets: ['latin'], weight: ['600'], variable: '--font-outfit' })

// The menu shows Projects and Articles as soon as the first one is published.
export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { template: `%s | ${site.name}`, default: site.name },
  icons: {
    icon: [
      { url: '/favicon/favicon.svg', type: 'image/svg+xml' },
      { url: '/favicon/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/favicon/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
    ],
    shortcut: '/favicon/favicon.ico',
    apple: '/favicon/apple-touch-icon.png',
  },
  manifest: '/favicon/site.webmanifest',
}

export const viewport: Viewport = { themeColor: '#10252E' }

export default async function Layout({ children }: { children: ReactNode }) {
  const [messages, t, lists] = await Promise.all([getMessages(), getTranslations('nav'), publishedLists()])
  // Only the texts the menu and the contact form need go to the browser.
  const { nav, common, contact, services } = messages

  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${plex.variable} ${outfit.variable}`}>
      <body className="bg-white font-sans text-body antialiased">
        <a href="#content" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-4">
          {t('skip')}
        </a>
        <NextIntlClientProvider messages={{ nav, common, contact, services }}>
          <SiteHeader lists={lists} />
          <main id="content">{children}</main>
        </NextIntlClientProvider>
        <SiteFooter lists={lists} />
      </body>
    </html>
  )
}

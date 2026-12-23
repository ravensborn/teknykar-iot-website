import type { Metadata, Viewport } from 'next'
import { hasLocale, NextIntlClientProvider } from 'next-intl'
import { getMessages, getTranslations } from 'next-intl/server'
import { IBM_Plex_Sans, IBM_Plex_Sans_Arabic, Outfit } from 'next/font/google'
import { notFound } from 'next/navigation'
import type { ReactNode } from 'react'

import { SiteFooter } from '@/components/SiteFooter'
import { SiteHeader } from '@/components/SiteHeader'
import { localeMeta, routing } from '@/i18n/routing'
import { publishedLists } from '@/lib/data'
import { site } from '@/lib/site'

import '../globals.css'

const plex = IBM_Plex_Sans({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--font-plex' })
// For Kurdish and Arabic. English pages need it only for the names in the language menu, so it isn't loaded ahead.
const plexArabic = IBM_Plex_Sans_Arabic({ subsets: ['arabic'], weight: ['400', '500', '600'], variable: '--font-plex-arabic', preload: false })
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

type Props = { children: ReactNode; params: Promise<{ locale: string }> }

export default async function Layout({ children, params }: Props) {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  const { lang, dir } = localeMeta[locale]
  const [messages, t, lists] = await Promise.all([getMessages(), getTranslations('nav'), publishedLists()])
  // Only the texts the menu and the contact form need go to the browser.
  const { nav, common, contact, services } = messages

  return (
    <html lang={lang} dir={dir} data-scroll-behavior="smooth" className={`${plex.variable} ${plexArabic.variable} ${outfit.variable}`}>
      <body className="bg-white font-sans text-body antialiased">
        <a href="#content" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-4">
          {t('skip')}
        </a>
        <NextIntlClientProvider messages={{ nav, common, contact, services }}>
          <SiteHeader lists={lists} />
          <main id="content">{children}</main>
          {/* Inside the provider because its links need the language of the page. */}
          <SiteFooter lists={lists} />
        </NextIntlClientProvider>
      </body>
    </html>
  )
}

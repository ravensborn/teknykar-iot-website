import type { Metadata } from 'next'

import { type Locale, routing } from '@/i18n/routing'

// Fixed company details used by the header, footer, contact page and structured data.
export const site = {
  name: 'Teknykar IoT',
  url: process.env.SITE_URL || 'http://localhost:4400',
  phone: '+9647503807676',
  phoneLabel: '+964 750 380 7676',
  salesEmail: 'sales@teknykar.com',
  infoEmail: 'info@teknykar.com',
  mapUrl: 'https://www.google.com/maps/search/?api=1&query=Khabat+Street+Ankawa+Erbil',
  // The partner store that sells hardware; this site sells nothing itself.
  storeUrl: 'https://everythingiot.net',
  socials: {
    LinkedIn: 'https://www.linkedin.com/company/teknykar-iot',
    Facebook: 'https://www.facebook.com/teknykar2023',
    Instagram: 'https://www.instagram.com/teknykar_iot',
    YouTube: 'https://www.youtube.com/@Teknykar-IOT',
  },
}

/** The languages the privacy policy and the terms are written in. Other languages show the English text with a note. */
export const legalLanguages: readonly Locale[] = ['en']

/** The path of a page in a language: English at the root, the others under /ku or /ar. */
export function localePath(locale: Locale, path: string) {
  if (locale === routing.defaultLocale) return path
  return `/${locale}${path === '/' ? '' : path}`
}

/** The address of a page in each language it exists in, for hreflang. `x-default` is for everyone else. */
export function languageLinks(path: string, languages: readonly Locale[], base = '') {
  const url = (l: Locale) => `${base}${base && localePath(l, path) === '/' ? '' : localePath(l, path)}`
  return { ...Object.fromEntries(languages.map((l) => [l, url(l)])), 'x-default': url(routing.defaultLocale) }
}

// Open Graph wants language_TERRITORY codes.
const ogLocale: Record<Locale, string> = { en: 'en_US', ku: 'ckb_IQ', ar: 'ar_IQ' }

/**
 * Title, description, canonical address, hreflang and Open Graph for a page. `languages` are the ones it is written in;
 * in any other language the page shows English text, so it names the English page as the original.
 */
export function pageMetadata({
  locale,
  path,
  title,
  description,
  image,
  type = 'website',
  languages = routing.locales,
}: {
  locale: Locale
  path: string
  title: string
  description?: string | null
  image?: string | null
  type?: 'website' | 'article'
  languages?: readonly Locale[]
}): Metadata {
  return {
    title,
    description: description ?? undefined,
    alternates: {
      canonical: localePath(languages.includes(locale) ? locale : routing.defaultLocale, path),
      languages: languages.length > 1 ? languageLinks(path, languages) : undefined,
    },
    openGraph: {
      type,
      siteName: site.name,
      title,
      description: description ?? undefined,
      locale: ogLocale[locale],
      url: localePath(locale, path),
      images: [image || '/images/og-default.jpg'],
    },
  }
}

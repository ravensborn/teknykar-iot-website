import { defineRouting } from 'next-intl/routing'

// English lives at the root (/about), Kurdish and Arabic under /ku and /ar.
export const routing = defineRouting({
  locales: ['en', 'ku', 'ar'],
  defaultLocale: 'en',
  localePrefix: 'as-needed',
  // The address alone decides the language, so nothing about the visitor is stored.
  localeDetection: false,
  localeCookie: false,
  // Pages declare their own hreflang links, because some are not translated into every language.
  alternateLinks: false,
})

export type Locale = (typeof routing.locales)[number]

declare module 'next-intl' {
  interface AppConfig {
    Locale: Locale
  }
}

// `ku` in the URL means Kurdish Sorani. Its standard code is `ckb`; `ku` alone usually
// means Kurmanji, so the page's `lang` is `ckb`. `hreflang` is different: Google reads only
// two-letter ISO 639-1 codes there and ignores `ckb`, so Kurdish is `ku`.
export const localeMeta: Record<Locale, { lang: string; dir: 'ltr' | 'rtl'; name: string }> = {
  en: { lang: 'en', dir: 'ltr', name: 'English' },
  ku: { lang: 'ckb', dir: 'rtl', name: 'کوردی' },
  ar: { lang: 'ar', dir: 'rtl', name: 'العربية' },
}

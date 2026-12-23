import type { Locale } from '@/i18n/routing'

let count = 0

type Visitor = { headers: Record<string, string>; locale: Locale; reset: () => void }

/**
 * The request headers and the language of the page the code under test sees. Each test starts as a new visitor
 * with its own address, so one test's requests never count against another's rate limit.
 */
export const visitor: Visitor = {
  headers: {},
  locale: 'en',
  reset() {
    count += 1
    this.locale = 'en'
    this.headers = { 'x-forwarded-for': `10.${(count >> 16) & 255}.${(count >> 8) & 255}.${count & 255}` }
  },
}

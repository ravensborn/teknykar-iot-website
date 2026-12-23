import { describe, expect, it } from 'vitest'

import { routing } from '@/i18n/routing'
import { contactTopics } from '@/lib/contactTopics'
import ar from '@/messages/ar.json'
import en from '@/messages/en.json'
import ku from '@/messages/ku.json'

/** Every text of a language file by its full key, such as "home.chain.0.title". */
function flatten(value: unknown, key = ''): Record<string, string> {
  if (typeof value === 'string') return { [key]: value }
  return Object.assign({}, ...Object.entries(value as object).map(([k, v]) => flatten(v, key ? `${key}.${k}` : k)))
}

/** The values a text takes, such as {page} and {total}. */
const placeholders = (text: string) => [...new Set([...text.matchAll(/\{\s*(\w+)\s*[,}]/g)].map((match) => match[1]))].sort()

const english = flatten(en)
const translations = { ku: flatten(ku), ar: flatten(ar) }

describe('the texts of the site', () => {
  it('have a file for every language of the site', () => {
    expect(['en', ...Object.keys(translations)].sort()).toEqual([...routing.locales].sort())
  })

  it.each(['ku', 'ar'] as const)('are all in %s too, none empty and none that English lacks, with the same values filled in', (locale) => {
    const texts = translations[locale]

    expect(Object.keys(texts).sort()).toEqual(Object.keys(english).sort())
    expect(Object.keys(texts).filter((key) => !texts[key].trim())).toEqual([])
    expect(Object.keys(texts).filter((key) => String(placeholders(texts[key])) !== String(placeholders(english[key])))).toEqual([])
  })

  it('name every topic of the contact form', () => {
    expect(Object.keys(en.contact.form.topics).sort()).toEqual([...contactTopics].sort())
  })
})

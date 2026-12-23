import { readFile } from 'fs/promises'
import type { Metadata } from 'next'
import { getLocale, getTranslations } from 'next-intl/server'
import path from 'path'

import { legalLanguages, pageMetadata } from '@/lib/site'

import { PageHeader } from './PageHeader'

type Doc = 'privacy' | 'terms'

export async function legalMetadata(doc: Doc): Promise<Metadata> {
  const t = await getTranslations('legal')
  return pageMetadata({ locale: await getLocale(), path: `/${doc}`, title: t(`${doc}Title`), description: t(`${doc}Description`), languages: legalLanguages })
}

export async function LegalPage({ doc }: { doc: Doc }) {
  const locale = await getLocale()
  const t = await getTranslations('legal')
  const tCommon = await getTranslations('common')
  // Trusted HTML that ships with the code.
  const html = await readFile(path.join(process.cwd(), 'src/content/legal', `${doc}.html`), 'utf8')
  const title = t(`${doc}Title`)

  return (
    <>
      <PageHeader title={title} intro={t('updated')} crumbs={[{ label: title, href: `/${doc}` }]} />
      <div className="wrap py-12 lg:py-16">
        {!legalLanguages.includes(locale) && <p className="mb-8 max-w-3xl border-s-3 border-brand bg-surface p-5 text-ink">{tCommon('englishOnly')}</p>}
        <article
          lang="en"
          dir="ltr"
          className="prose max-w-3xl text-body prose-headings:font-semibold prose-headings:text-ink prose-a:text-link"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      </div>
    </>
  )
}

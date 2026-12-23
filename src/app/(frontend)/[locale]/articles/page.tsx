import type { Metadata } from 'next'
import { getLocale, getTranslations } from 'next-intl/server'
import { notFound } from 'next/navigation'

import { ArrowLink } from '@/components/ArrowLink'
import { ContactBand } from '@/components/ContactBand'
import { EntryCard } from '@/components/EntryCard'
import { PageHeader } from '@/components/PageHeader'
import { formatDate, listLanguages, listPublished } from '@/lib/data'
import { pageMetadata } from '@/lib/site'

type Props = { searchParams: Promise<{ page?: string | string[] }> }

const pageNumber = (value: string | string[] | undefined) => (/^[1-9]\d{0,4}$/.test(String(value)) ? Number(value) : 1)
const address = (page: number) => (page > 1 ? `/articles?page=${page}` : '/articles')

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const page = pageNumber((await searchParams).page)
  const t = await getTranslations('articles')
  const title = page > 1 ? `${t('metaTitle')} (${page})` : t('metaTitle')
  return pageMetadata({ locale: await getLocale(), path: address(page), title, description: t('metaDescription'), languages: await listLanguages('articles') })
}

export default async function ArticlesPage({ searchParams }: Props) {
  const page = pageNumber((await searchParams).page)
  const locale = await getLocale()
  const t = await getTranslations()
  const { docs, totalPages } = await listPublished('articles', locale, { limit: 12, page })
  if (docs.length === 0) notFound()

  return (
    <>
      <PageHeader title={t('articles.title')} intro={t('articles.intro')} crumbs={[{ label: t('articles.title'), href: '/articles' }]} />
      <div className="wrap py-12 lg:py-20">
        <ul className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {docs.map((a) => (
            <li key={a.id}>
              <EntryCard entry={a} href={`/articles/${a.slug}`} meta={formatDate(locale, a.publishedAt)} />
            </li>
          ))}
        </ul>
        {totalPages > 1 && (
          <nav className="mt-14 flex flex-wrap items-center gap-8 border-t border-line pt-6">
            {page > 1 && <ArrowLink href={address(page - 1)}>{t('common.previous')}</ArrowLink>}
            <span className="text-sm text-muted">{t('common.page', { page, total: totalPages })}</span>
            {page < totalPages && <ArrowLink href={address(page + 1)}>{t('common.next')}</ArrowLink>}
          </nav>
        )}
      </div>
      <ContactBand />
    </>
  )
}

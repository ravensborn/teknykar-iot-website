import type { Metadata } from 'next'
import { getLocale, getTranslations } from 'next-intl/server'
import { notFound } from 'next/navigation'

import { ContactBand } from '@/components/ContactBand'
import { EntryBody } from '@/components/EntryBody'
import { EntryCard } from '@/components/EntryCard'
import { JsonLd } from '@/components/JsonLd'
import { PageHeader } from '@/components/PageHeader'
import { entryLanguages, formatDate, getBySlug, imageUrl, listPublished } from '@/lib/data'
import { localePath, pageMetadata, site } from '@/lib/site'

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await getLocale()
  const article = await getBySlug('articles', (await params).slug, locale)
  if (!article) return {}
  return pageMetadata({
    locale,
    path: `/articles/${article.slug}`,
    title: article.seo?.title || article.title,
    description: article.seo?.description || article.summary,
    image: imageUrl(article.cover, 'large'),
    type: 'article',
    languages: await entryLanguages('articles', article.id),
  })
}

export default async function ArticlePage({ params }: Props) {
  const locale = await getLocale()
  const article = await getBySlug('articles', (await params).slug, locale)
  if (!article) notFound()
  const t = await getTranslations('articles')
  const { docs: related } = await listPublished('articles', locale, { limit: 3, except: article.id })
  const cover = imageUrl(article.cover, 'large')
  const organization = { '@type': 'Organization', name: site.name, url: site.url }

  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: article.title,
          description: article.summary ?? undefined,
          image: cover ? [new URL(cover, site.url).toString()] : undefined,
          datePublished: article.publishedAt,
          dateModified: article.updatedAt,
          mainEntityOfPage: `${site.url}${localePath(locale, `/articles/${article.slug}`)}`,
          // Articles carry no byline; the company is the author.
          author: organization,
          publisher: { ...organization, logo: { '@type': 'ImageObject', url: `${site.url}/favicon/icon-512x512.png` } },
        }}
      />
      <PageHeader
        title={article.title}
        crumbs={[
          { label: t('title'), href: '/articles' },
          { label: article.title, href: `/articles/${article.slug}` },
        ]}
      />
      <EntryBody
        entry={article}
        aside={
          <time dateTime={article.publishedAt} className="text-muted">
            {formatDate(locale, article.publishedAt)}
          </time>
        }
      />
      {related.length > 0 && (
        <section className="bg-surface">
          <div className="wrap py-14 lg:py-20">
            <h2 className="title-2">{t('related')}</h2>
            <ul className="mt-10 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((a) => (
                <li key={a.id}>
                  <EntryCard entry={a} href={`/articles/${a.slug}`} meta={formatDate(locale, a.publishedAt)} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
      <ContactBand />
    </>
  )
}

import type { Metadata } from 'next'
import { getLocale, getTranslations } from 'next-intl/server'
import { notFound } from 'next/navigation'

import { ContactBand } from '@/components/ContactBand'
import { EntryBody } from '@/components/EntryBody'
import { PageHeader } from '@/components/PageHeader'
import { entryLanguages, formatDate, getBySlug, imageUrl } from '@/lib/data'
import { pageMetadata } from '@/lib/site'

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await getLocale()
  const project = await getBySlug('projects', (await params).slug, locale)
  if (!project) return {}
  return pageMetadata({
    locale,
    path: `/projects/${project.slug}`,
    title: project.seo?.title || project.title,
    description: project.seo?.description || project.summary,
    image: imageUrl(project.cover, 'large'),
    type: 'article',
    languages: await entryLanguages('projects', project.id),
  })
}

export default async function ProjectPage({ params }: Props) {
  const locale = await getLocale()
  const project = await getBySlug('projects', (await params).slug, locale)
  if (!project) notFound()
  const t = await getTranslations('projects')
  const facts = [
    { label: t('client'), value: project.client },
    { label: t('location'), value: project.location },
    { label: t('completed'), value: formatDate(locale, project.completedAt, 'month') },
  ].filter((f) => f.value)

  return (
    <>
      <PageHeader
        title={project.title}
        crumbs={[
          { label: t('title'), href: '/projects' },
          { label: project.title, href: `/projects/${project.slug}` },
        ]}
      />
      <EntryBody
        entry={project}
        aside={
          <dl>
            {facts.map((f) => (
              <div key={f.label} className="border-t border-line py-3">
                <dt className="text-sm text-muted">{f.label}</dt>
                <dd className="font-medium text-ink">{f.value}</dd>
              </div>
            ))}
          </dl>
        }
      />
      <ContactBand />
    </>
  )
}

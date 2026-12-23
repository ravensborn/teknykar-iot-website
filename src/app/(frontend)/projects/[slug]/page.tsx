import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { notFound } from 'next/navigation'

import { ContactBand } from '@/components/ContactBand'
import { EntryBody } from '@/components/EntryBody'
import { PageHeader } from '@/components/PageHeader'
import { formatDate, getBySlug, imageUrl } from '@/lib/data'
import { pageMetadata } from '@/lib/site'

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = await getBySlug('projects', (await params).slug)
  if (!project) return {}
  return pageMetadata({
    path: `/projects/${project.slug}`,
    title: project.seo?.title || project.title,
    description: project.seo?.description || project.summary,
    image: imageUrl(project.cover, 'large'),
    type: 'article',
  })
}

export default async function ProjectPage({ params }: Props) {
  const project = await getBySlug('projects', (await params).slug)
  if (!project) notFound()
  const t = await getTranslations('projects')
  const facts = [
    { label: t('client'), value: project.client },
    { label: t('location'), value: project.location },
    { label: t('completed'), value: formatDate(project.completedAt, 'month') },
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

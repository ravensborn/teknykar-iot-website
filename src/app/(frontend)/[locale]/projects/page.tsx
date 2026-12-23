import type { Metadata } from 'next'
import { getLocale, getTranslations } from 'next-intl/server'
import { notFound } from 'next/navigation'

import { ContactBand } from '@/components/ContactBand'
import { EntryCard } from '@/components/EntryCard'
import { PageHeader } from '@/components/PageHeader'
import { listLanguages, listPublished, projectMeta } from '@/lib/data'
import { pageMetadata } from '@/lib/site'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('projects')
  return pageMetadata({ locale: await getLocale(), path: '/projects', title: t('metaTitle'), description: t('metaDescription'), languages: await listLanguages('projects') })
}

export default async function ProjectsPage() {
  const locale = await getLocale()
  const t = await getTranslations('projects')
  const { docs } = await listPublished('projects', locale, { limit: 200 })
  // The page opens, and appears in the menu, with the first project.
  if (docs.length === 0) notFound()

  return (
    <>
      <PageHeader title={t('title')} intro={t('intro')} crumbs={[{ label: t('title'), href: '/projects' }]} />
      <ul className="wrap grid gap-x-6 gap-y-12 py-12 sm:grid-cols-2 lg:grid-cols-3 lg:py-20">
        {docs.map((p) => (
          <li key={p.id}>
            <EntryCard entry={p} href={`/projects/${p.slug}`} meta={projectMeta(locale, p)} />
          </li>
        ))}
      </ul>
      <ContactBand />
    </>
  )
}

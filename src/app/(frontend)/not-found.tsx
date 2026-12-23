import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'

import { ArrowLink } from '@/components/ArrowLink'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('notFound')
  return { title: t('title') }
}

export default async function NotFound() {
  const t = await getTranslations()
  const links = [
    { href: '/', label: t('nav.home') },
    { href: '/platform', label: t('nav.platformOverview') },
    { href: '/services', label: t('nav.services') },
    { href: '/contact', label: t('nav.contact') },
  ]

  return (
    <section className="wrap py-16 lg:py-28">
      <p className="font-medium text-link">404</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight text-ink sm:text-5xl">{t('notFound.title')}</h1>
      <p className="mt-5 text-lg">{t('notFound.text')}</p>
      <ul className="mt-8 space-y-4">
        {links.map((l) => (
          <li key={l.href}>
            <ArrowLink href={l.href}>{l.label}</ArrowLink>
          </li>
        ))}
      </ul>
    </section>
  )
}

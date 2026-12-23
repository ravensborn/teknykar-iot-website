import type { Metadata } from 'next'
import { getLocale, getTranslations } from 'next-intl/server'
import Image from 'next/image'

import { ContactBand } from '@/components/ContactBand'
import { PageHeader } from '@/components/PageHeader'
import { Link } from '@/i18n/navigation'
import { services } from '@/lib/services'
import { pageMetadata } from '@/lib/site'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('services')
  return pageMetadata({ locale: await getLocale(), path: '/services', title: t('metaTitle'), description: t('metaDescription') })
}

export default async function ServicesPage() {
  const t = await getTranslations('services')

  return (
    <>
      <PageHeader title={t('title')} intro={t('intro')} crumbs={[{ label: t('title'), href: '/services' }]} />
      <ul className="wrap grid gap-x-6 gap-y-12 py-12 sm:grid-cols-2 lg:grid-cols-3 lg:py-20">
        {services.map((s, i) => (
          <li key={s}>
            <Link href={`/services/${s}`} className="group block">
              <div className="relative aspect-[3/2] bg-surface">
                <Image
                  src={`/images/services/${s}.webp`}
                  alt=""
                  fill
                  loading={i < 3 ? 'eager' : 'lazy'}
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  className="object-cover"
                />
              </div>
              <h2 className="mt-5 text-2xl font-semibold text-ink group-hover:text-link">{t(`items.${s}.title`)}</h2>
              <p className="mt-2 leading-relaxed">{t(`items.${s}.summary`)}</p>
            </Link>
          </li>
        ))}
      </ul>
      <ContactBand />
    </>
  )
}

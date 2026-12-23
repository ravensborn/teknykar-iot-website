import type { Metadata } from 'next'
import { getLocale, getTranslations } from 'next-intl/server'
import Image from 'next/image'

import { ArrowLink } from '@/components/ArrowLink'
import { ContactBand } from '@/components/ContactBand'
import { PageHeader } from '@/components/PageHeader'
import { pageMetadata } from '@/lib/site'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('lns')
  return pageMetadata({ locale: await getLocale(), path: '/platform/lns', title: t('metaTitle'), description: t('metaDescription'), image: '/images/lns.webp' })
}

export default async function LnsPage() {
  const t = await getTranslations('lns')
  const tPlatform = await getTranslations('platform')

  return (
    <>
      <PageHeader
        title={t('title')}
        intro={t('intro')}
        crumbs={[
          { label: tPlatform('title'), href: '/platform' },
          { label: t('title'), href: '/platform/lns' },
        ]}
      />
      <section className="wrap grid gap-x-16 gap-y-10 py-12 lg:grid-cols-12 lg:items-center lg:py-20">
        <div className="lg:col-span-6">
          <h2 className="title-2">{t('whatTitle')}</h2>
          <p className="mt-5 text-lg leading-relaxed">{t('what1')}</p>
          <p className="mt-4 text-lg leading-relaxed">{t('what2')}</p>
        </div>
        <div className="relative aspect-[3/2] lg:col-span-6">
          <Image src="/images/lns.webp" alt="" fill priority sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
        </div>
      </section>
      <section className="bg-surface">
        <div className="wrap py-14 lg:py-20">
          <h2 className="title-2">{t('jobsTitle')}</h2>
          <ul className="mt-9 grid gap-x-10 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
            {(t.raw('jobs') as { title: string; text: string }[]).map((job) => (
              <li key={job.title} className="border-t-2 border-ink pt-5">
                <h3 className="text-xl font-medium text-ink">{job.title}</h3>
                <p className="mt-2 leading-relaxed">{job.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className="wrap grid gap-x-12 gap-y-4 py-12 lg:grid-cols-12 lg:py-16">
        <h2 className="text-2xl font-semibold text-balance text-ink lg:col-span-5">{t('useTitle')}</h2>
        <div className="lg:col-span-7">
          <p className="text-lg leading-relaxed">{t('useText')}</p>
          <ArrowLink href="/services/connectivity" className="mt-3">
            {t('useLink')}
          </ArrowLink>
        </div>
      </section>
      <ContactBand />
    </>
  )
}

import type { Metadata } from 'next'
import { getLocale, getTranslations } from 'next-intl/server'
import Image from 'next/image'

import { ArrowLink } from '@/components/ArrowLink'
import { ContactBand } from '@/components/ContactBand'
import { PageHeader } from '@/components/PageHeader'
import { pageMetadata, site } from '@/lib/site'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('about')
  return pageMetadata({ locale: await getLocale(), path: '/about', title: t('metaTitle'), description: t('metaDescription') })
}

export default async function AboutPage() {
  const t = await getTranslations('about')

  return (
    <>
      <PageHeader title={t('title')} intro={t('intro')} crumbs={[{ label: t('title'), href: '/about' }]} />
      <section className="wrap grid gap-x-16 gap-y-10 py-12 lg:grid-cols-12 lg:items-center lg:py-20">
        <div className="relative aspect-[3/2] lg:col-span-6">
          <Image src="/images/hero.webp" alt="" fill priority sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
        </div>
        <div className="lg:col-span-6">
          <h2 className="title-2">{t('storyTitle')}</h2>
          <p className="mt-5 text-lg leading-relaxed">{t('story1')}</p>
          <p className="mt-4 text-lg leading-relaxed">{t('story2')}</p>
        </div>
      </section>
      <section className="bg-surface">
        <div className="wrap grid gap-x-12 gap-y-9 py-14 lg:grid-cols-12 lg:py-20">
          <h2 className="title-2 lg:col-span-4">{t('workTitle')}</h2>
          <ol className="grid gap-x-10 gap-y-9 sm:grid-cols-2 lg:col-span-8">
            {(t.raw('work') as { title: string; text: string }[]).map((w) => (
              <li key={w.title} className="border-t-2 border-ink pt-5">
                <h3 className="text-xl font-medium text-ink">{w.title}</h3>
                <p className="mt-2 leading-relaxed">{w.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <section className="wrap grid gap-x-12 gap-y-4 py-12 lg:grid-cols-12 lg:py-16">
        <h2 className="text-2xl font-semibold text-ink lg:col-span-5">{t('groupTitle')}</h2>
        <div className="lg:col-span-7">
          <p className="text-lg leading-relaxed">{t('groupText')}</p>
          <ArrowLink href={site.storeUrl} className="mt-3">
            {t('groupLink')}
          </ArrowLink>
        </div>
      </section>
      <ContactBand />
    </>
  )
}

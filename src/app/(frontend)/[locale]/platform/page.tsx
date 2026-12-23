import type { Metadata } from 'next'
import { getLocale, getTranslations } from 'next-intl/server'
import Image from 'next/image'

import { ArrowLink } from '@/components/ArrowLink'
import { ContactBand } from '@/components/ContactBand'
import { PageHeader } from '@/components/PageHeader'
import { ReadingsPanel } from '@/components/ReadingsPanel'
import { pageMetadata } from '@/lib/site'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('platform')
  return pageMetadata({ locale: await getLocale(), path: '/platform', title: t('metaTitle'), description: t('metaDescription') })
}

export default async function PlatformPage() {
  const t = await getTranslations('platform')

  return (
    <>
      <PageHeader title={t('title')} intro={t('intro')} crumbs={[{ label: t('title'), href: '/platform' }]} />

      <section className="wrap grid gap-x-16 gap-y-12 py-12 lg:grid-cols-12 lg:py-20">
        <div className="lg:col-span-7">
          <ReadingsPanel />
        </div>
        <ul className="lg:col-span-5">
          {(t.raw('features') as { title: string; text: string }[]).map((f) => (
            <li key={f.title} className="border-t border-line py-5 first:border-t-0 first:pt-0">
              <h2 className="text-xl font-semibold text-ink">{f.title}</h2>
              <p className="mt-1.5 leading-relaxed">{f.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section id="apps" className="scroll-mt-8 bg-surface">
        <div className="wrap grid gap-x-16 gap-y-10 py-14 lg:grid-cols-12 lg:items-center lg:py-20">
          <div className="lg:col-span-6">
            <h2 className="title-2">{t('appsTitle')}</h2>
            <h3 className="mt-8 text-xl font-medium text-ink">{t('webTitle')}</h3>
            <p className="mt-2 leading-relaxed">{t('webText')}</p>
            <h3 className="mt-7 text-xl font-medium text-ink">{t('mobileTitle')}</h3>
            <p className="mt-2 leading-relaxed">{t('mobileText')}</p>
          </div>
          <div className="relative aspect-[3/2] lg:col-span-6">
            <Image src="/images/apps.webp" alt="" fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
          </div>
        </div>
      </section>

      <section className="wrap py-14 lg:py-20">
        <div className="grid gap-x-12 gap-y-4 lg:grid-cols-12">
          <h2 className="text-2xl font-semibold text-ink lg:col-span-5">{t('lnsTitle')}</h2>
          <div className="lg:col-span-7">
            <p className="text-lg leading-relaxed">{t('lnsText')}</p>
            <ArrowLink href="/platform/lns" className="mt-3">
              {t('lnsLink')}
            </ArrowLink>
          </div>
        </div>
      </section>
      <ContactBand />
    </>
  )
}

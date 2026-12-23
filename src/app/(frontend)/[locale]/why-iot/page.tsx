import type { Metadata } from 'next'
import { getLocale, getTranslations } from 'next-intl/server'

import { ContactBand } from '@/components/ContactBand'
import { PageHeader } from '@/components/PageHeader'
import { pageMetadata } from '@/lib/site'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('why')
  return pageMetadata({ locale: await getLocale(), path: '/why-iot', title: t('metaTitle'), description: t('metaDescription') })
}

const results = ['growth', 'sustainability', 'performance', 'analytics', 'customers', 'operations'] as const

export default async function WhyPage() {
  const t = await getTranslations('why')

  return (
    <>
      <PageHeader title={t('title')} intro={t('intro')} crumbs={[{ label: t('title'), href: '/why-iot' }]} />
      <div className="wrap pb-10 lg:pb-16">
        {results.map((key) => (
          <section key={key} id={key} className="grid scroll-mt-4 gap-x-12 gap-y-5 border-b border-line py-10 last:border-b-0 lg:grid-cols-12 lg:py-14">
            <h2 className="text-2xl font-semibold text-ink lg:col-span-3">{t(`items.${key}.title`)}</h2>
            <div className="lg:col-span-5">
              <p className="text-xl leading-snug font-medium text-balance text-ink">{t(`items.${key}.lead`)}</p>
              <p className="mt-3 leading-relaxed">{t(`items.${key}.text`)}</p>
            </div>
            <div className="self-start border-s-3 border-brand bg-surface p-5 lg:col-span-4 lg:p-6">
              <p className="text-sm font-medium text-link">{t('start')}</p>
              <p className="mt-1 leading-relaxed text-ink">{t(`items.${key}.start`)}</p>
            </div>
          </section>
        ))}
      </div>
      <ContactBand />
    </>
  )
}

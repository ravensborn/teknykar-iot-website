import type { Metadata } from 'next'
import { getLocale, getTranslations } from 'next-intl/server'

import { PageHeader } from '@/components/PageHeader'
import { contactTopic } from '@/lib/contactTopics'
import { pageMetadata, site } from '@/lib/site'

import { ContactForm } from './ContactForm'

type Props = { searchParams: Promise<{ topic?: string | string[] }> }

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('contact')
  return pageMetadata({ locale: await getLocale(), path: '/contact', title: t('metaTitle'), description: t('metaDescription') })
}

export default async function ContactPage({ searchParams }: Props) {
  const { topic } = await searchParams
  const t = await getTranslations('contact')
  const tCommon = await getTranslations('common')
  const link = '-my-1 inline-block py-2 text-link underline decoration-link/30 underline-offset-4 hover:decoration-link'

  const details = [
    { label: t('phone'), value: <a href={`tel:${site.phone}`} dir="ltr" className={link}>{site.phoneLabel}</a> },
    { label: t('sales'), value: <a href={`mailto:${site.salesEmail}`} className={link}>{site.salesEmail}</a> },
    { label: t('general'), value: <a href={`mailto:${site.infoEmail}`} className={link}>{site.infoEmail}</a> },
    {
      label: t('office'),
      value: (
        <>
          {tCommon('address')}
          <br />
          <a href={site.mapUrl} target="_blank" rel="noopener" className={link}>
            {t('map')}
          </a>
        </>
      ),
    },
    {
      label: t('hours'),
      value: (
        <>
          {tCommon('hours')}
          <br />
          {t('closed')}
        </>
      ),
    },
  ]

  return (
    <>
      <PageHeader title={t('title')} intro={t('intro')} crumbs={[{ label: t('title'), href: '/contact' }]} />
      <div className="wrap grid gap-x-16 gap-y-14 py-12 lg:grid-cols-12 lg:py-20">
        <div className="lg:col-span-7">
          <h2 className="mb-6 text-2xl font-semibold text-ink">{t('form.title')}</h2>
          <ContactForm topic={contactTopic(topic)} />
        </div>
        <dl className="self-start border-b border-line lg:col-span-5">
          {details.map((d) => (
            <div key={d.label} className="border-t border-line py-4">
              <dt className="text-sm text-muted">{d.label}</dt>
              <dd className="mt-0.5 leading-relaxed text-ink">{d.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </>
  )
}

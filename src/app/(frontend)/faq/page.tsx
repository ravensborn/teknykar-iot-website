import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'

import { ContactBand } from '@/components/ContactBand'
import { ChevronDown } from '@/components/Icons'
import { JsonLd } from '@/components/JsonLd'
import { PageHeader } from '@/components/PageHeader'
import { getPayloadClient } from '@/lib/data'
import { pageMetadata } from '@/lib/site'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('faq')
  return pageMetadata({ path: '/faq', title: t('metaTitle'), description: t('metaDescription') })
}

export default async function FaqPage() {
  const t = await getTranslations('faq')
  const payload = await getPayloadClient()
  const { docs } = await payload.find({ collection: 'faq', limit: 200, depth: 0 })

  return (
    <>
      {docs.length > 0 && (
        <JsonLd
          data={{
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: docs.map((i) => ({ '@type': 'Question', name: i.question, acceptedAnswer: { '@type': 'Answer', text: i.answer } })),
          }}
        />
      )}
      <PageHeader title={t('title')} intro={t('intro')} crumbs={[{ label: t('title'), href: '/faq' }]} />
      <div className="wrap py-10 lg:py-16">
        <div className="max-w-4xl divide-y divide-line">
          {docs.map((item) => (
            <details key={item.id} className="group [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex cursor-pointer items-center justify-between gap-6 py-5 hover:text-link">
                <h2 className="font-sans text-lg font-medium text-ink group-hover:text-link">{item.question}</h2>
                <ChevronDown className="shrink-0 text-link group-open:rotate-180" />
              </summary>
              <p className="max-w-3xl pb-7 leading-relaxed wrap-anywhere whitespace-pre-line">{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
      <ContactBand />
    </>
  )
}

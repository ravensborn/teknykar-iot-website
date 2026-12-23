import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import Image from 'next/image'
import Link from 'next/link'

import { ArrowLink } from '@/components/ArrowLink'
import { ContactBand } from '@/components/ContactBand'
import { Check } from '@/components/Icons'
import { PageHeader } from '@/components/PageHeader'
import { ReadingsPanel } from '@/components/ReadingsPanel'
import { getPayloadClient } from '@/lib/data'
import { pageMetadata } from '@/lib/site'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('platform')
  return pageMetadata({ path: '/platform', title: t('metaTitle'), description: t('metaDescription') })
}

const price = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })

export default async function PlatformPage() {
  const t = await getTranslations('platform')
  const payload = await getPayloadClient()
  const { docs: packages } = await payload.find({ collection: 'packages', limit: 12, depth: 0 })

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

      {/* Packages, managed in the admin */}
      {packages.length > 0 && (
        <section id="packages" className="wrap scroll-mt-8 py-14 lg:py-24">
          <div className="grid gap-x-12 gap-y-4 lg:grid-cols-12 lg:items-end">
            <h2 className="title-2 lg:col-span-7">{t('packagesTitle')}</h2>
            <p className="max-w-md text-lg leading-relaxed lg:col-span-5">{t('packagesText')}</p>
          </div>
          <ul className="mt-10 grid gap-6 lg:grid-cols-3">
            {packages.map((p) => (
              <li key={p.id} className="flex flex-col border border-line border-t-ink p-6 sm:p-8">
                <h3 className="text-2xl font-medium text-ink">{p.name}</h3>
                <p className="mt-3 text-ink">
                  {p.monthlyPrice == null ? (
                    <span className="text-2xl font-medium">{t('onRequest')}</span>
                  ) : (
                    <>
                      <span className="text-3xl font-medium tabular-nums">{price.format(p.monthlyPrice)}</span> {t('perMonth')}
                    </>
                  )}
                </p>
                <p className="mt-4 leading-relaxed">{p.summary}</p>
                <ul className="mt-5 mb-8 space-y-2.5">
                  {p.features?.map((f) => (
                    <li key={f.id} className="flex gap-3">
                      <Check width={18} height={18} className="mt-1 shrink-0 text-brand" />
                      {f.text}
                    </li>
                  ))}
                </ul>
                <Link href="/contact?topic=platform" className="btn-outline mt-auto">
                  {t('ask', { name: p.name })}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="wrap pb-14 lg:pb-20">
        <div className="grid gap-x-12 gap-y-4 border-t border-line pt-12 lg:grid-cols-12 lg:pt-16">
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

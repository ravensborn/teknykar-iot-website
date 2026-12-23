import type { Metadata } from 'next'
import { getLocale, getTranslations } from 'next-intl/server'
import Image from 'next/image'
import { notFound } from 'next/navigation'

import { ArrowLink } from '@/components/ArrowLink'
import { ContactBand } from '@/components/ContactBand'
import { Check } from '@/components/Icons'
import { JsonLd } from '@/components/JsonLd'
import { PageHeader } from '@/components/PageHeader'
import { type Service, services } from '@/lib/services'
import { localePath, pageMetadata, site } from '@/lib/site'

type Props = { params: Promise<{ slug: string }> }

const isService = (slug: string): slug is Service => (services as readonly string[]).includes(slug)

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  if (!isService(slug)) return {}
  const t = await getTranslations('services.items')
  return pageMetadata({
    locale: await getLocale(),
    path: `/services/${slug}`,
    title: t(`${slug}.metaTitle`),
    description: t(`${slug}.metaDescription`),
    image: `/images/services/${slug}.webp`,
  })
}

export default async function ServicePage({ params }: Props) {
  const { slug } = await params
  if (!isService(slug)) notFound()
  const locale = await getLocale()
  const t = await getTranslations('services')
  const title = t(`items.${slug}.title`)

  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'Service',
          name: title,
          description: t(`items.${slug}.metaDescription`),
          url: `${site.url}${localePath(locale, `/services/${slug}`)}`,
          areaServed: { '@type': 'Country', name: 'Iraq' },
          provider: { '@type': 'Organization', name: site.name, url: site.url },
        }}
      />
      <PageHeader
        title={title}
        intro={t(`items.${slug}.summary`)}
        crumbs={[
          { label: t('title'), href: '/services' },
          { label: title, href: `/services/${slug}` },
        ]}
      />

      <div className="wrap grid gap-x-16 gap-y-10 py-12 lg:grid-cols-12 lg:py-20">
        <div className="relative aspect-[3/2] self-start bg-surface lg:col-span-7">
          <Image src={`/images/services/${slug}.webp`} alt="" fill priority sizes="(min-width: 1280px) 700px, (min-width: 1024px) 58vw, 100vw" className="object-cover" />
        </div>
        <div className="lg:col-span-5">
          <p className="text-xl leading-relaxed text-ink">{t(`items.${slug}.lead`)}</p>
          <h2 className="mt-9 text-2xl font-semibold text-ink">{t('includes')}</h2>
          <ul className="mt-4 border-b border-line">
            {(t.raw(`items.${slug}.includes`) as string[]).map((item) => (
              <li key={item} className="flex gap-3 border-t border-line py-3">
                <Check width={18} height={18} className="mt-1 shrink-0 text-brand" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <section className="bg-surface">
        <div className="wrap py-14 lg:py-20">
          <h2 className="title-2">{t('examples')}</h2>
          <ul className="mt-9 grid gap-x-10 gap-y-8 md:grid-cols-3">
            {(t.raw(`items.${slug}.examples`) as { title: string; text: string }[]).map((e) => (
              <li key={e.title} className="border-t-2 border-ink pt-5">
                <h3 className="text-xl font-medium text-ink">{e.title}</h3>
                <p className="mt-2 leading-relaxed">{e.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <nav aria-label={t('others')} className="wrap py-12 lg:py-16">
        <h2 className="text-2xl font-semibold text-ink">{t('others')}</h2>
        <ul className="mt-6 grid gap-x-10 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
          {services
            .filter((s) => s !== slug)
            .map((s) => (
              <li key={s}>
                <ArrowLink href={`/services/${s}`}>{t(`items.${s}.title`)}</ArrowLink>
              </li>
            ))}
        </ul>
      </nav>
      <ContactBand />
    </>
  )
}

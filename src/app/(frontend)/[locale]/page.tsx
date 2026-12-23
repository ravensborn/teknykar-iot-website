import type { Metadata } from 'next'
import { getLocale, getTranslations } from 'next-intl/server'
import Image from 'next/image'

import { ArrowLink } from '@/components/ArrowLink'
import { ContactBand } from '@/components/ContactBand'
import { EntryCard } from '@/components/EntryCard'
import { ArrowRight, Check } from '@/components/Icons'
import { JsonLd } from '@/components/JsonLd'
import { ReadingsPanel } from '@/components/ReadingsPanel'
import { Link } from '@/i18n/navigation'
import { formatDate, getPayloadClient, imageUrl, listPublished, projectMeta } from '@/lib/data'
import { services } from '@/lib/services'
import { pageMetadata, site } from '@/lib/site'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('home')
  const title = t('metaTitle')
  return { ...pageMetadata({ locale: await getLocale(), path: '/', title, description: t('metaDescription') }), title: { absolute: title } }
}

const startingPoints = ['growth', 'sustainability', 'performance'] as const

export default async function HomePage() {
  const locale = await getLocale()
  const t = await getTranslations()
  const payload = await getPayloadClient()
  const [{ docs: partners }, { docs: projects }, { docs: articles }] = await Promise.all([
    payload.find({ collection: 'partners', limit: 60, depth: 1 }),
    listPublished('projects', locale, { limit: 3 }),
    listPublished('articles', locale, { limit: 3 }),
  ])

  return (
    <>
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'WebSite', name: site.name, url: site.url }} />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          // A company with an office people can visit, so search engines can show its address and hours.
          '@type': 'LocalBusiness',
          name: site.name,
          url: site.url,
          logo: `${site.url}/favicon/icon-512x512.png`,
          image: `${site.url}/images/og-default.jpg`,
          email: site.infoEmail,
          telephone: site.phone,
          address: {
            '@type': 'PostalAddress',
            streetAddress: 'Khabat Street, Ankawa',
            postalCode: '44001',
            addressLocality: 'Erbil',
            addressRegion: 'Kurdistan Region',
            addressCountry: 'IQ',
          },
          // The same hours as common.hours in src/messages/en.json.
          openingHoursSpecification: {
            '@type': 'OpeningHoursSpecification',
            dayOfWeek: ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'],
            opens: '09:00',
            closes: '17:00',
          },
          sameAs: Object.values(site.socials),
        }}
      />

      {/* The headline across the page, then the photo with the four steps of an IoT system beside it. */}
      <section className="wrap pt-12 pb-12 lg:pt-20">
        <div className="grid gap-x-12 gap-y-6 lg:grid-cols-12 lg:items-end">
          <h1 className="text-4xl leading-[1.08] rtl:leading-[1.3] font-semibold tracking-tight text-balance text-ink sm:text-6xl lg:col-span-7">{t('home.title')}</h1>
          <div className="lg:col-span-5">
            <p className="max-w-xl text-lg leading-relaxed">{t('home.intro')}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/contact?topic=project" className="btn-primary">
                {t('home.primary')}
              </Link>
              <Link href="/platform" className="btn-outline">
                {t('home.secondary')}
              </Link>
            </div>
          </div>
        </div>
        <div className="mt-12 grid lg:mt-16 lg:grid-cols-12">
          <div className="relative aspect-[3/2] lg:col-span-8">
            <Image src="/images/hero.webp" alt="" fill priority sizes="(min-width: 1280px) 811px, (min-width: 1024px) 66vw, 100vw" className="object-cover" />
          </div>
          <div className="bg-ink p-6 text-white/80 sm:p-8 lg:col-span-4 lg:flex lg:flex-col lg:justify-center xl:p-10">
            <h2 className="text-xl font-semibold text-white">{t('home.chainTitle')}</h2>
            <ol className="mt-4">
              {(t.raw('home.chain') as { title: string; text: string }[]).map((step, i) => (
                <li key={step.title} className="flex gap-4 border-t border-white/15 py-4 last:pb-0">
                  <span className="w-4 shrink-0 font-medium text-brand-light">{i + 1}</span>
                  <p className="leading-snug">
                    <strong className="font-medium text-white">{step.title}</strong> {step.text}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* Services as a plain list */}
      <section className="wrap grid gap-x-12 gap-y-10 py-12 lg:grid-cols-12 lg:py-20">
        <div className="lg:col-span-4">
          <h2 className="title-2">{t('home.servicesTitle')}</h2>
          <p className="mt-4 max-w-md text-lg leading-relaxed">{t('home.servicesText')}</p>
        </div>
        <ul className="border-b border-line lg:col-span-8">
          {services.map((s) => (
            <li key={s} className="border-t border-line">
              <Link href={`/services/${s}`} className="group grid items-start gap-x-8 gap-y-1 py-6 pe-10 sm:grid-cols-[13rem_1fr] sm:pe-0">
                <h3 className="text-lg font-medium text-ink group-hover:text-link">{t(`services.items.${s}.title`)}</h3>
                <p className="relative leading-relaxed sm:pe-12">
                  {t(`services.items.${s}.summary`)}
                  <ArrowRight className="absolute top-1 -end-10 text-link sm:end-0" />
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* The platform */}
      <section className="bg-surface">
        <div className="wrap grid gap-x-16 gap-y-10 py-14 lg:grid-cols-12 lg:items-center lg:py-24">
          <div className="lg:col-span-5">
            <h2 className="title-2">{t('home.platformTitle')}</h2>
            <p className="mt-5 text-lg leading-relaxed">{t('home.platformText')}</p>
            <ul className="mt-6 space-y-3">
              {(t.raw('home.platformPoints') as string[]).map((point) => (
                <li key={point} className="flex gap-3">
                  <Check width={18} height={18} className="mt-1 shrink-0 text-brand" />
                  {point}
                </li>
              ))}
            </ul>
            <ArrowLink href="/platform" className="mt-5">
              {t('home.platformLink')}
            </ArrowLink>
          </div>
          <div className="lg:col-span-7">
            <ReadingsPanel />
          </div>
        </div>
      </section>

      {/* Three of the results on the Why IoT page */}
      <section className="wrap py-14 lg:py-24">
        <div className="grid gap-x-12 gap-y-4 lg:grid-cols-12 lg:items-end">
          <h2 className="title-2 lg:col-span-7">{t('home.whyTitle')}</h2>
          <p className="max-w-md text-lg leading-relaxed lg:col-span-5">{t('home.whyText')}</p>
        </div>
        <ul className="mt-10 grid gap-x-6 gap-y-10 md:grid-cols-3">
          {startingPoints.map((key) => (
            <li key={key}>
              <Link href={`/why-iot#${key}`} className="group block">
                <div className="relative aspect-[3/2] bg-surface">
                  <Image src={`/images/why/${key}.webp`} alt="" fill sizes="(min-width: 768px) 33vw, 100vw" className="object-cover" />
                </div>
                <h3 className="mt-5 text-xl font-medium text-balance text-ink group-hover:text-link">{t(`why.items.${key}.lead`)}</h3>
                <p className="mt-2 leading-relaxed">
                  <span className="font-medium text-ink">{t('why.start')}:</span> {t(`why.items.${key}.start`)}
                </p>
              </Link>
            </li>
          ))}
        </ul>
        <ArrowLink href="/why-iot" className="mt-7">
          {t('home.whyLink')}
        </ArrowLink>
      </section>

      {projects.length > 0 && (
        <section className="wrap py-14 lg:py-20">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <h2 className="title-2">{t('home.projectsTitle')}</h2>
            <ArrowLink href="/projects">{t('home.projectsLink')}</ArrowLink>
          </div>
          <ul className="mt-10 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((p) => (
              <li key={p.id}>
                <EntryCard entry={p} href={`/projects/${p.slug}`} meta={projectMeta(locale, p)} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Partner logos, managed in the admin */}
      {partners.length > 0 && (
        <section className="wrap py-14 lg:py-20">
          <h2 className="title-2">{t('home.partnersTitle')}</h2>
          <ul className="mt-10 grid grid-cols-2 border-t border-s border-line sm:grid-cols-3 lg:grid-cols-5">
            {partners.map((p) => {
              const logo = imageUrl(p.logo)
              const picture = logo && (
                <Image src={logo} alt={p.name} width={180} height={80} className="h-12 w-auto max-w-full object-contain sm:h-14" />
              )
              const cell = 'flex h-28 items-center justify-center px-6'
              return (
                <li key={p.id} className="border-e border-b border-line">
                  {p.website ? (
                    <a href={p.website} target="_blank" rel="noopener" className={`${cell} hover:bg-surface`}>
                      {picture}
                    </a>
                  ) : (
                    <span className={cell}>{picture}</span>
                  )}
                </li>
              )
            })}
          </ul>
        </section>
      )}

      {articles.length > 0 && (
        <section className="wrap py-14 lg:py-20">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <h2 className="title-2">{t('home.articlesTitle')}</h2>
            <ArrowLink href="/articles">{t('home.articlesLink')}</ArrowLink>
          </div>
          <ul className="mt-10 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {articles.map((a) => (
              <li key={a.id}>
                <EntryCard entry={a} href={`/articles/${a.slug}`} meta={formatDate(locale, a.publishedAt)} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <ContactBand />
    </>
  )
}

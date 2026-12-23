import { getTranslations } from 'next-intl/server'
import Image from 'next/image'

import { Link } from '@/i18n/navigation'
import { services } from '@/lib/services'
import { site } from '@/lib/site'

const link = 'inline-block py-2.5 hover:text-link hover:underline underline-offset-4'

export async function SiteFooter({ lists }: { lists: { projects: boolean; articles: boolean } }) {
  const t = await getTranslations()

  const columns = [
    {
      title: t('nav.platform'),
      links: [
        { label: t('nav.platformOverview'), href: '/platform' },
        { label: t('nav.lns'), href: '/platform/lns' },
        { label: t('nav.why'), href: '/why-iot' },
      ],
    },
    { title: t('nav.services'), links: services.map((s) => ({ label: t(`services.items.${s}.title`), href: `/services/${s}` })) },
    {
      title: t('footer.company'),
      links: [
        { label: t('nav.about'), href: '/about' },
        ...(lists.projects ? [{ label: t('nav.projects'), href: '/projects' }] : []),
        ...(lists.articles ? [{ label: t('nav.articles'), href: '/articles' }] : []),
        { label: t('nav.faq'), href: '/faq' },
        { label: t('footer.store'), href: site.storeUrl },
      ],
    },
  ]

  return (
    <footer className="bg-surface text-sm">
      <div className="wrap grid grid-cols-2 gap-x-4 gap-y-10 py-14 sm:gap-x-8 lg:grid-cols-12">
        <div className="col-span-2 lg:col-span-4 lg:pe-10">
          <Image src="/images/logo-light.svg" alt={site.name} width={1034} height={160} unoptimized className="h-auto w-44" />
          <p className="mt-5 max-w-xs leading-relaxed">{t('footer.about')}</p>
          <ul className="mt-4 flex flex-wrap gap-x-5">
            {Object.entries(site.socials).map(([name, href]) => (
              <li key={name}>
                <a href={href} className={link}>
                  {name}
                </a>
              </li>
            ))}
          </ul>
        </div>
        {columns.map((col) => (
          <div key={col.title} className="lg:col-span-2">
            <h2 className="mb-2 font-sans font-medium text-base text-ink">{col.title}</h2>
            <ul>
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className={link}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <div className="lg:col-span-2">
          <h2 className="mb-2 font-sans font-medium text-base text-ink">{t('footer.contact')}</h2>
          <ul>
            <li>
              <a href={`tel:${site.phone}`} dir="ltr" className={link}>
                {site.phoneLabel}
              </a>
            </li>
            <li>
              <a href={`mailto:${site.salesEmail}`} className={link}>
                {site.salesEmail}
              </a>
            </li>
          </ul>
          <p className="py-2.5 leading-relaxed">{t('common.address')}</p>
        </div>
      </div>
      <div className="wrap">
        <div className="flex flex-col gap-x-8 border-t border-line py-5 text-muted sm:flex-row sm:items-center sm:justify-between">
          <p className="py-2">{t('footer.copyright', { year: new Date().getFullYear() })}</p>
          <ul className="flex gap-6">
            <li>
              <Link href="/privacy" className={link}>
                {t('footer.privacy')}
              </Link>
            </li>
            <li>
              <Link href="/terms" className={link}>
                {t('footer.terms')}
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  )
}

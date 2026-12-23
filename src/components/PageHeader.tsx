import { getLocale, getTranslations } from 'next-intl/server'

import { Link } from '@/i18n/navigation'
import { textLanguage } from '@/lib/language'
import { localePath, site } from '@/lib/site'

import { JsonLd } from './JsonLd'

export type Crumb = { label: string; href: string }

/** The top of every inner page: breadcrumbs with their structured data, the page's only h1, and an intro beside it. */
export async function PageHeader({ title, intro, crumbs }: { title: string; intro?: string; crumbs: Crumb[] }) {
  const locale = await getLocale()
  const t = await getTranslations('nav')
  const trail = [{ label: t('home'), href: '/' }, ...crumbs]

  return (
    <header className="border-b border-line">
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: trail.map((c, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name: c.label,
            item: `${site.url}${localePath(locale, c.href)}`,
          })),
        }}
      />
      <div className="wrap pt-6 pb-10 lg:pt-8 lg:pb-16">
        <nav aria-label={t('breadcrumb')}>
          <ol className="flex flex-wrap items-center gap-x-2 text-sm text-muted">
            {trail.map((c, i) => (
              <li key={c.href} className="flex items-center gap-2">
                {i > 0 && <span aria-hidden="true">/</span>}
                {i === trail.length - 1 ? (
                  <span aria-current="page" {...textLanguage(c.label)}>{c.label}</span>
                ) : (
                  <Link href={c.href} className="inline-block py-3 underline decoration-line underline-offset-4 hover:text-link hover:decoration-link">
                    {c.label}
                  </Link>
                )}
              </li>
            ))}
          </ol>
        </nav>
        <div className="mt-6 grid gap-x-12 gap-y-5 lg:mt-10 lg:grid-cols-12 lg:items-end">
          <h1 {...textLanguage(title)} className="text-4xl leading-[1.1] rtl:text-right rtl:leading-[1.3] font-semibold tracking-tight text-balance text-ink sm:text-5xl lg:col-span-7">{title}</h1>
          {intro && <p className="max-w-xl text-lg leading-relaxed lg:col-span-5">{intro}</p>}
        </div>
      </div>
    </header>
  )
}

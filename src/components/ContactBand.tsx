import { getTranslations } from 'next-intl/server'

import { Link } from '@/i18n/navigation'
import { site } from '@/lib/site'

/** The invitation to write or call that closes most pages. */
export async function ContactBand() {
  const t = await getTranslations()

  return (
    <section className="bg-ink text-white/80">
      <div className="wrap grid gap-x-12 gap-y-8 py-14 lg:grid-cols-12 lg:items-center lg:py-20">
        <div className="lg:col-span-7">
          <h2 className="text-3xl font-semibold tracking-tight text-balance text-white sm:text-4xl">{t('contactBand.title')}</h2>
          <p className="mt-4 max-w-xl text-lg leading-relaxed">{t('contactBand.text')}</p>
        </div>
        <div className="flex flex-col items-start gap-5 lg:col-span-5 lg:border-s lg:border-white/20 lg:ps-12">
          <Link href="/contact" className="btn-primary">
            {t('contactBand.button')}
          </Link>
          <p>
            <a href={`tel:${site.phone}`} dir="ltr" className="-my-1 inline-block py-2 text-xl font-medium text-white hover:text-brand-light">
              {site.phoneLabel}
            </a>
            <span className="block text-sm">{t('common.hours')}</span>
          </p>
        </div>
      </div>
    </section>
  )
}

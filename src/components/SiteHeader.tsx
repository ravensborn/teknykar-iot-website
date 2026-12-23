'use client'

import { useLocale, useTranslations } from 'next-intl'
import Image from 'next/image'
import { type FocusEvent as ReactFocusEvent, type MouseEvent as ReactMouseEvent, useEffect, useRef, useState } from 'react'

import { Link, usePathname } from '@/i18n/navigation'
import { localeMeta, routing } from '@/i18n/routing'
import { services } from '@/lib/services'
import { localePath, site } from '@/lib/site'

import { ChevronDown, Close, Menu } from './Icons'

type NavItem = { label: string; href: string }
type NavEntry = NavItem & { items?: NavItem[] }

/** `lists` says which lists have something in them; the menu leaves out empty ones. */
export function SiteHeader({ lists }: { lists: { projects: boolean; articles: boolean } }) {
  const t = useTranslations()
  const locale = useLocale()
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  // The desktop dropdown opened by a click or tap. Hover opens them too, but touch screens have no hover.
  const [openGroup, setOpenGroup] = useState<string | null>(null)
  const desktopNav = useRef<HTMLElement>(null)
  const menuButton = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!openGroup && !open) return
    const close = (e: PointerEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent) {
        if (e.key !== 'Escape') return
        setOpenGroup(null)
        if (open) menuButton.current?.focus()
        setOpen(false)
      } else if (!desktopNav.current?.contains(e.target as Node)) setOpenGroup(null)
    }
    document.addEventListener('pointerdown', close)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('pointerdown', close)
      document.removeEventListener('keydown', close)
    }
  }, [openGroup, open])

  const nav: NavEntry[] = [
    {
      label: t('nav.platform'),
      href: '/platform',
      items: [
        { label: t('nav.platformOverview'), href: '/platform' },
        { label: t('nav.lns'), href: '/platform/lns' },
      ],
    },
    {
      label: t('nav.services'),
      href: '/services',
      items: [
        { label: t('nav.allServices'), href: '/services' },
        ...services.map((s) => ({ label: t(`services.items.${s}.title`), href: `/services/${s}` })),
      ],
    },
    { label: t('nav.why'), href: '/why-iot' },
    ...(lists.projects ? [{ label: t('nav.projects'), href: '/projects' }] : []),
    ...(lists.articles ? [{ label: t('nav.articles'), href: '/articles' }] : []),
    { label: t('nav.about'), href: '/about' },
  ]

  const inSection = (href: string) => pathname === href || pathname.startsWith(`${href}/`)
  const current = (href: string) => (pathname === href ? ('page' as const) : undefined)

  // Hover, click, tap and the keyboard all open a dropdown; leaving it with the mouse or the Tab key closes it.
  const groupProps = (group: string) => ({
    className: 'group relative',
    onMouseLeave: () => setOpenGroup(null),
    onBlur: (e: ReactFocusEvent<HTMLDivElement>) => {
      if (!e.currentTarget.contains(e.relatedTarget)) setOpenGroup((g) => (g === group ? null : g))
    },
    onClick: (e: ReactMouseEvent) => {
      if ((e.target as HTMLElement).closest('a')) setOpenGroup(null)
    },
  })
  // The page you are on, or the section it belongs to, has an orange line under it.
  const topLink = (href: string) =>
    `flex h-20 items-center gap-1 border-b-3 pt-[3px] font-medium text-ink hover:text-link ${inSection(href) ? 'border-brand' : 'border-transparent'}`

  // Plain links: a new language loads the page again with its own text direction.
  const languages = (className: string) => (
    <ul aria-label={t('nav.language')} className="flex gap-x-5">
      {routing.locales.map((l) => (
        <li key={l}>
          <a href={localePath(l, pathname)} lang={localeMeta[l].lang} hrefLang={l} aria-current={l === locale ? 'true' : undefined} className={className}>
            {localeMeta[l].name}
          </a>
        </li>
      ))}
    </ul>
  )

  return (
    <header className="relative z-30 border-b border-line bg-white">
      <div className="hidden bg-ink text-sm text-white/80 lg:block">
        <div className="wrap flex h-10 items-center justify-between">
          <p>{t('common.hours')}</p>
          <div className="flex gap-8">
            <a href={`mailto:${site.salesEmail}`} className="flex h-10 items-center hover:text-white">
              {site.salesEmail}
            </a>
            <a href={`tel:${site.phone}`} dir="ltr" className="flex h-10 items-center hover:text-white">
              {site.phoneLabel}
            </a>
            {languages('flex h-10 items-center hover:text-white aria-[current]:font-medium aria-[current]:text-white')}
          </div>
        </div>
      </div>

      <div className="wrap flex h-18 items-center justify-between gap-6 lg:h-20">
        <Link href="/" className="flex h-11 shrink-0 items-center" aria-label={`${site.name}, ${t('nav.home')}`}>
          <Image src="/images/logo-light.svg" alt="" width={1034} height={160} priority unoptimized className="h-7 w-auto lg:h-8" />
        </Link>

        <nav ref={desktopNav} aria-label={t('nav.main')} className="hidden items-center gap-8 lg:flex">
          {nav.map((entry) =>
            entry.items ? (
              <div key={entry.href} {...groupProps(entry.href)}>
                <button
                  type="button"
                  aria-expanded={openGroup === entry.href}
                  onClick={() => setOpenGroup((g) => (g === entry.href ? null : entry.href))}
                  className={topLink(entry.href)}
                >
                  {entry.label}
                  <ChevronDown width={16} height={16} />
                </button>
                <ul
                  className={`absolute top-full -start-5 z-40 min-w-64 border border-line bg-white py-2 group-hover:visible ${openGroup === entry.href ? 'visible' : 'invisible'}`}
                >
                  {entry.items.map((item) => (
                    <li key={item.href}>
                      <Link href={item.href} aria-current={current(item.href)} className="block px-5 py-2.5 text-ink hover:bg-surface aria-[current]:font-medium aria-[current]:text-link">
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <Link key={entry.href} href={entry.href} aria-current={current(entry.href)} className={topLink(entry.href)}>
                {entry.label}
              </Link>
            ),
          )}
          <Link href="/contact" className="btn-primary min-h-11 px-5">
            {t('nav.contact')}
          </Link>
        </nav>

        <button
          ref={menuButton}
          type="button"
          className="-me-2.5 flex size-11 items-center justify-center text-ink lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? t('nav.closeMenu') : t('nav.openMenu')}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <Close width={26} height={26} /> : <Menu width={26} height={26} />}
        </button>
      </div>

      {open && (
        <div
          id="mobile-menu"
          className="absolute inset-x-0 top-full max-h-[calc(100dvh-4.5rem)] overflow-y-auto overscroll-contain border-y border-line bg-white lg:hidden"
          onClick={(e) => {
            if ((e.target as HTMLElement).closest('a')) setOpen(false)
          }}
        >
          <nav aria-label={t('nav.main')} className="wrap py-4">
            <div className="border-b border-line pb-2">{languages('flex min-h-11 items-center text-ink aria-[current]:font-medium aria-[current]:text-link')}</div>
            {nav.map((entry) => (
              <div key={entry.href} className="border-b border-line py-2">
                {entry.items ? (
                  <>
                    <p className="pt-2 text-sm text-muted">{entry.label}</p>
                    <ul>
                      {entry.items.map((item) => (
                        <li key={item.href}>
                          <Link href={item.href} aria-current={current(item.href)} className="flex min-h-11 items-center text-ink aria-[current]:font-medium aria-[current]:text-link">
                            {item.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </>
                ) : (
                  <Link href={entry.href} aria-current={current(entry.href)} className="flex min-h-11 items-center text-ink aria-[current]:font-medium aria-[current]:text-link">
                    {entry.label}
                  </Link>
                )}
              </div>
            ))}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-5 pb-2">
              <Link href="/contact" className="btn-primary">
                {t('nav.contact')}
              </Link>
              <a href={`tel:${site.phone}`} dir="ltr" className="flex min-h-11 items-center font-medium text-ink">
                {site.phoneLabel}
              </a>
            </div>
          </nav>
        </div>
      )}
    </header>
  )
}

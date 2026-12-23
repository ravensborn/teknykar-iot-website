import Image from 'next/image'

import { Link } from '@/i18n/navigation'
import { imageUrl } from '@/lib/data'
import { textLanguage } from '@/lib/language'
import type { Article, Project } from '@/payload-types'

/** A teaser for an article or a project. */
export function EntryCard({ entry, href, meta }: { entry: Article | Project; href: string; meta: string }) {
  const cover = imageUrl(entry.cover, 'card')

  return (
    <Link href={href} className="group block">
      <div className="relative aspect-[3/2] overflow-hidden bg-surface">
        {cover && (
          <Image src={cover} alt="" fill sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="object-cover" />
        )}
      </div>
      <p className="mt-4 text-sm text-muted">{meta}</p>
      <h3 {...textLanguage(entry.title)} className="mt-1 rtl:text-right text-xl font-medium text-ink underline decoration-transparent underline-offset-4 transition-colors group-hover:decoration-link">
        {entry.title}
      </h3>
      {entry.summary && <p {...textLanguage(entry.summary)} className="mt-2 leading-relaxed rtl:text-right">{entry.summary}</p>}
    </Link>
  )
}

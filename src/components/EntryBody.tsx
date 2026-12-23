import { LinkJSXConverter, RichText } from '@payloadcms/richtext-lexical/react'
import { getLocale } from 'next-intl/server'
import Image from 'next/image'

import type { Locale } from '@/i18n/routing'
import { imageUrl } from '@/lib/data'
import { textLanguage } from '@/lib/language'
import { localePath } from '@/lib/site'
import type { Article, Project } from '@/payload-types'

/** The address of an article or project linked from a text, or its list when it is hidden or deleted. */
function linkedEntry(locale: Locale, { relationTo, value }: { relationTo: string; value: unknown }) {
  const entry = value as Article | Project | null
  return localePath(locale, entry?.slug && !entry.hidden ? `/${relationTo}/${entry.slug}` : `/${relationTo}`)
}

/** The cover, summary and text of an article or a project. */
export async function EntryBody({ entry, aside }: { entry: Article | Project; aside: React.ReactNode }) {
  const locale = await getLocale()
  const cover = entry.cover && typeof entry.cover === 'object' ? entry.cover : null
  const coverUrl = imageUrl(cover, 'large')

  return (
    <article className="wrap py-12 lg:py-16">
      {coverUrl && (
        <Image
          src={coverUrl}
          alt={cover?.alt ?? ''}
          width={cover?.sizes?.large?.width || cover?.width || 1600}
          height={cover?.sizes?.large?.height || cover?.height || 900}
          priority
          sizes="(min-width: 1280px) 1216px, 100vw"
          className="mb-12 aspect-[3/2] w-full object-cover sm:aspect-[21/9]"
        />
      )}
      <div className="grid gap-x-12 gap-y-8 lg:grid-cols-12">
        <div className="lg:col-span-3">{aside}</div>
        {/* wrap-anywhere: a long web address in the text would otherwise make a phone scroll sideways. */}
        <div {...textLanguage(entry.title)} className="wrap-anywhere lg:col-span-8 lg:col-start-5">
          {entry.summary && <p className="text-xl leading-relaxed text-ink">{entry.summary}</p>}
          {entry.content && (
            <RichText
              data={entry.content}
              converters={({ defaultConverters }) => ({
                ...defaultConverters,
                ...LinkJSXConverter({ internalDocToHref: ({ linkNode }) => linkedEntry(locale, linkNode.fields.doc!) }),
              })}
              className="prose prose-lg mt-8 max-w-none text-body prose-headings:font-semibold prose-headings:text-ink prose-a:text-link prose-strong:text-ink"
            />
          )}
        </div>
      </div>
    </article>
  )
}

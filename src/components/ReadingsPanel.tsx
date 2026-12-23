import { useTranslations } from 'next-intl'

// Room temperature over a day, in °C: it climbs while the door is open and passes the limit near the end.
const day = [3.2, 3.1, 3.3, 3.0, 3.2, 3.4, 3.3, 3.1, 3.5, 3.9, 3.6, 3.4, 3.3, 3.5, 3.8, 4.1, 3.9, 3.6, 3.4, 3.5, 4.2, 5.3, 4.6, 3.4]
const limit = 5

const width = 560
const height = 150
const x = (i: number) => (i / (day.length - 1)) * width
// The chart runs from 2 °C at the bottom to 6 °C at the top.
const y = (value: number) => height - ((value - 2) / 4) * height
const line = day.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(' ')

/** A drawn dashboard with example readings, for pages that explain the platform. */
export function ReadingsPanel() {
  const t = useTranslations('readings')
  const tiles = t.raw('tiles') as { label: string; value: string; state: string }[]

  return (
    <figure>
      <div className="border border-line bg-white p-5 sm:p-7">
        <div className="flex items-center justify-between gap-4 border-b border-line pb-4">
          <p className="font-medium text-ink">{t('title')}</p>
          <p className="flex items-center gap-2 text-sm text-ok">
            <span className="size-2 rounded-full bg-ok" />
            {t('live')}
          </p>
        </div>
        <dl className="grid sm:grid-cols-3">
          {tiles.map((tile, i) => (
            <div key={tile.label} className={`py-4 sm:py-5 ${i ? 'border-t border-line sm:border-t-0 sm:border-l sm:pl-5' : ''}`}>
              <dt className="text-sm text-muted">{tile.label}</dt>
              <dd className="mt-1 text-2xl font-medium text-ink tabular-nums">{tile.value}</dd>
              <dd className={`mt-1 text-sm font-medium ${i === tiles.length - 1 ? 'text-link' : 'text-ok'}`}>{tile.state}</dd>
            </div>
          ))}
        </dl>
        <div className="border-t border-line pt-4">
          <div className="flex flex-wrap justify-between gap-x-4 text-sm text-muted">
            <p>{t('chart')}</p>
            <p className="text-link">{t('limit')}</p>
          </div>
          <svg viewBox={`0 0 ${width} ${height}`} className="mt-3 h-auto w-full" aria-hidden="true">
            {[3, 4].map((v) => (
              <line key={v} x1={0} x2={width} y1={y(v)} y2={y(v)} className="stroke-line" />
            ))}
            <line x1={0} x2={width} y1={y(limit)} y2={y(limit)} className="stroke-brand" strokeDasharray="6 5" />
            <path d={line} className="fill-none stroke-ink" strokeWidth={2.5} strokeLinejoin="round" />
            <circle cx={x(21)} cy={y(day[21])} r={5} className="fill-brand" />
          </svg>
        </div>
      </div>
      <figcaption className="mt-3 text-sm text-muted">{t('caption')}</figcaption>
    </figure>
  )
}

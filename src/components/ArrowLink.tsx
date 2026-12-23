import { Link } from '@/i18n/navigation'

import { ArrowRight } from './Icons'

export function ArrowLink({ href, children, className = '' }: { href: string; children: React.ReactNode; className?: string }) {
  return (
    <Link href={href} className={`arrow-link ${className}`}>
      {children}
      <ArrowRight width={16} height={16} className="shrink-0" />
    </Link>
  )
}

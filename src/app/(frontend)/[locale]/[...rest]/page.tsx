import { notFound } from 'next/navigation'

// Any path without a page shows the site's not-found page.
export default function CatchAll() {
  notFound()
}

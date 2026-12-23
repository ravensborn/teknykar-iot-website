import Link from 'next/link'
import type { ServerProps } from 'payload'

// Admin home: how many messages from the contact form are waiting.
export async function DashboardSummary({ payload, user }: ServerProps) {
  if (user?.role !== 'admin') return null

  const { totalDocs } = await payload.count({ collection: 'messages', where: { read: { equals: false } } })

  return (
    <Link
      href="/admin/collections/messages?where[read][equals]=false"
      style={{
        display: 'block',
        maxWidth: 320,
        padding: 20,
        marginBottom: 32,
        borderRadius: 4,
        border: '1px solid var(--theme-elevation-150)',
        background: 'var(--theme-elevation-50)',
        textDecoration: 'none',
        color: 'inherit',
      }}
    >
      <div style={{ fontSize: 36, fontWeight: 700 }}>{totalDocs}</div>
      <div style={{ marginTop: 4 }}>{totalDocs === 1 ? 'Unread message' : 'Unread messages'}</div>
    </Link>
  )
}

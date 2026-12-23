import type { Access } from 'payload'

// Two staff roles. Admins do everything; Editors manage content and never see messages.
export const isAdmin: Access = ({ req }) => req.user?.role === 'admin'
export const isStaff: Access = ({ req }) => Boolean(req.user)

/** Hides an admin-only collection from Editors' navigation. */
export const hiddenFromEditors = ({ user }: { user: unknown }) => (user as { role?: string } | null)?.role !== 'admin'

/** Public read of everything not marked hidden; staff also see hidden items. */
export const publicUnlessHidden: Access = ({ req }) => (req.user ? true : { hidden: { not_equals: true } })

export const staffContent = {
  read: () => true,
  create: isStaff,
  update: isStaff,
  delete: isStaff,
}

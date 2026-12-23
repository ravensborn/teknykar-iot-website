import type { CollectionConfig } from 'payload'

import { hiddenFromEditors, isAdmin, staffContent } from '../access'
import { sortOrderField } from '../fields'
import { contactTopics } from '../lib/contactTopics'

// The platform's monthly packages. Visitors ask about them; nothing is sold on the site.
export const Packages: CollectionConfig = {
  slug: 'packages',
  admin: {
    useAsTitle: 'name',
    group: 'Content',
    description: 'Shown on the platform page.',
    defaultColumns: ['name', 'monthlyPrice', 'sortOrder'],
  },
  access: staffContent,
  defaultSort: 'sortOrder',
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'summary', type: 'textarea', required: true },
    {
      name: 'monthlyPrice',
      label: 'Price per month (US dollars)',
      type: 'number',
      min: 0,
      admin: { description: 'Leave empty to show "Price on request"' },
    },
    {
      name: 'features',
      type: 'array',
      labels: { singular: 'Feature', plural: 'Features' },
      fields: [{ name: 'text', type: 'text', required: true }],
    },
    sortOrderField,
  ],
}

export const Partners: CollectionConfig = {
  slug: 'partners',
  admin: {
    useAsTitle: 'name',
    group: 'Content',
    description: 'The logos on the home page.',
    defaultColumns: ['name', 'website', 'sortOrder'],
  },
  access: staffContent,
  defaultSort: 'sortOrder',
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'logo', type: 'upload', relationTo: 'media', required: true },
    {
      name: 'website',
      type: 'text',
      validate: (value: unknown) =>
        !value || (typeof value === 'string' && /^https?:\/\/\S+$/.test(value)) ? true : 'Start with https://',
    },
    sortOrderField,
  ],
}

export const Faq: CollectionConfig = {
  slug: 'faq',
  labels: { singular: 'FAQ question', plural: 'FAQ' },
  admin: { useAsTitle: 'question', group: 'Content', defaultColumns: ['question', 'sortOrder'] },
  access: staffContent,
  defaultSort: 'sortOrder',
  fields: [
    { name: 'question', type: 'text', required: true },
    { name: 'answer', type: 'textarea', required: true },
    sortOrderField,
  ],
}

export const Messages: CollectionConfig = {
  slug: 'messages',
  admin: {
    useAsTitle: 'name',
    group: 'Inbox',
    defaultColumns: ['name', 'topic', 'email', 'read', 'createdAt'],
    hidden: hiddenFromEditors,
  },
  // The contact form writes through the server, so nobody creates messages through the API.
  access: { read: isAdmin, create: () => false, update: isAdmin, delete: isAdmin },
  defaultSort: '-createdAt',
  fields: [
    { name: 'name', type: 'text', required: true, admin: { readOnly: true } },
    { name: 'email', type: 'email', required: true, admin: { readOnly: true } },
    { name: 'phone', type: 'text', admin: { readOnly: true } },
    { name: 'topic', type: 'select', options: [...contactTopics], admin: { readOnly: true } },
    { name: 'message', type: 'textarea', required: true, admin: { readOnly: true } },
    { name: 'read', type: 'checkbox', defaultValue: false, admin: { position: 'sidebar' } },
  ],
}

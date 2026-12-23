import type { CollectionConfig } from 'payload'

import { publicUnlessHidden, staffContent } from '../access'
import { hiddenField, seoField, slugField } from '../fields'

export const Articles: CollectionConfig = {
  slug: 'articles',
  admin: {
    useAsTitle: 'title',
    group: 'Content',
    description: 'The Articles link appears in the menu once an article is published.',
    defaultColumns: ['title', 'publishedAt', 'hidden'],
  },
  access: { ...staffContent, read: publicUnlessHidden },
  defaultSort: '-publishedAt',
  fields: [
    { name: 'title', type: 'text', required: true, localized: true },
    slugField('The address of the article, e.g. planning-an-iot-project'),
    {
      name: 'publishedAt',
      type: 'date',
      required: true,
      defaultValue: () => new Date().toISOString(),
      index: true,
      admin: { position: 'sidebar' },
    },
    hiddenField,
    { name: 'cover', type: 'upload', relationTo: 'media' },
    { name: 'summary', type: 'textarea', localized: true, maxLength: 300 },
    { name: 'content', type: 'richText', localized: true },
    seoField,
  ],
}

// Work Teknykar has delivered. The site has no projects until staff add real ones.
export const Projects: CollectionConfig = {
  slug: 'projects',
  admin: {
    useAsTitle: 'title',
    group: 'Content',
    description: 'The Projects link appears in the menu once a project is published.',
    defaultColumns: ['title', 'client', 'completedAt', 'hidden'],
  },
  access: { ...staffContent, read: publicUnlessHidden },
  defaultSort: '-completedAt',
  fields: [
    { name: 'title', type: 'text', required: true, localized: true },
    slugField('The address of the project, e.g. cold-store-monitoring-erbil'),
    {
      name: 'completedAt',
      label: 'Completed',
      type: 'date',
      required: true,
      index: true,
      admin: { position: 'sidebar', date: { pickerAppearance: 'monthOnly', displayFormat: 'MMMM yyyy' } },
    },
    hiddenField,
    { name: 'client', type: 'text', localized: true, admin: { description: 'Leave empty if the client should not be named' } },
    { name: 'location', type: 'text', localized: true, admin: { description: 'e.g. Erbil' } },
    { name: 'cover', type: 'upload', relationTo: 'media', required: true },
    { name: 'summary', type: 'textarea', localized: true, required: true, maxLength: 300 },
    { name: 'content', type: 'richText', localized: true },
    seoField,
  ],
}

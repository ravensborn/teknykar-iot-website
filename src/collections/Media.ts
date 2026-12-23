import { randomUUID } from 'crypto'
import path from 'path'
import type { CollectionBeforeOperationHook, CollectionConfig } from 'payload'

import { staffContent } from '../access'

const webp = (quality: number) => ({ format: 'webp', options: { quality } }) as const

/**
 * Every uploaded image is stored under a random UUID instead of its own file name.
 * Payload replaces the extension with .webp when it converts the image.
 */
const renameToUUID: CollectionBeforeOperationHook = ({ operation, req }) => {
  if ((operation === 'create' || operation === 'update') && req.file) {
    req.file.name = `${randomUUID()}${path.extname(req.file.name)}`
  }
}

export const Media: CollectionConfig = {
  slug: 'media',
  admin: { group: 'Content', useAsTitle: 'alt' },
  access: staffContent,
  hooks: { beforeOperation: [renameToUUID] },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
    },
  ],
  // Images are converted to WebP, at most 2000 px on the longer side.
  upload: {
    mimeTypes: ['image/*'],
    resizeOptions: { width: 2000, height: 2000, fit: 'inside', withoutEnlargement: true },
    formatOptions: webp(82),
    imageSizes: [
      { name: 'card', width: 640, formatOptions: webp(80) },
      { name: 'large', width: 1600, formatOptions: webp(82) },
    ],
  },
}

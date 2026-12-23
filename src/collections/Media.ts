import { randomUUID } from 'crypto'
import path from 'path'
import type { CollectionBeforeDeleteHook, CollectionBeforeOperationHook, CollectionConfig } from 'payload'
import { APIError } from 'payload'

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

/**
 * Projects and partners must have their picture, so it can't be deleted from under them. Payload erases
 * the files before the record, so without this check the page would be left with a broken picture.
 */
const keepRequiredPictures: CollectionBeforeDeleteHook = async ({ id, req }) => {
  const [projects, partners] = await Promise.all([
    req.payload.find({ collection: 'projects', where: { cover: { equals: id } }, limit: 1, depth: 0, req }),
    req.payload.find({ collection: 'partners', where: { logo: { equals: id } }, limit: 1, depth: 0, req }),
  ])
  const user = projects.docs[0] ? `project "${projects.docs[0].title}"` : partners.docs[0] && `partner "${partners.docs[0].name}"`
  if (user) throw new APIError(`The ${user} uses this picture. Give it another picture first.`, 409, null, true)
}

export const Media: CollectionConfig = {
  slug: 'media',
  admin: { group: 'Content', useAsTitle: 'alt' },
  access: staffContent,
  hooks: { beforeOperation: [renameToUUID], beforeDelete: [keepRequiredPictures] },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
      localized: true,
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

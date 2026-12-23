import { createHash, timingSafeEqual } from 'crypto'
import type { Endpoint } from 'payload'

const digest = (value: string) => createHash('sha256').update(value).digest()

/**
 * POST /api/seed runs the seeder inside the running site. It answers only to a
 * request that carries PAYLOAD_SECRET, which is what `npm run seed` sends.
 */
export const seedEndpoint: Endpoint = {
  path: '/seed',
  method: 'post',
  handler: async (req) => {
    const secret = process.env.PAYLOAD_SECRET
    const sent = req.headers.get('authorization')?.replace(/^Bearer /, '') ?? ''
    if (!secret || !timingSafeEqual(digest(sent), digest(secret))) {
      return Response.json({ error: 'Forbidden' }, { status: 403 })
    }
    try {
      // Loaded on demand so the seed data stays out of memory until it is needed.
      const { seed } = await import('./seed')
      return Response.json({ done: await seed(req.payload) })
    } catch (error) {
      req.payload.logger.error(error)
      return Response.json({ error: (error as Error).message }, { status: 500 })
    }
  },
}

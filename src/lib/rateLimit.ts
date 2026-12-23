import { headers } from 'next/headers'

// A small in-memory limit per visitor IP. It resets when the server restarts,
// which is enough to stop a script from flooding the forms.
const hits = new Map<string, number[]>()

export async function allowRequest(bucket: string, limit: number, windowMs: number) {
  const h = await headers()
  const ip = h.get('cf-connecting-ip') || h.get('x-forwarded-for')?.split(',')[0]?.trim() || h.get('x-real-ip') || 'unknown'
  const key = `${bucket}:${ip}`
  const now = Date.now()
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs)
  if (recent.length >= limit) {
    hits.set(key, recent)
    return false
  }
  recent.push(now)
  hits.set(key, recent)
  return true
}

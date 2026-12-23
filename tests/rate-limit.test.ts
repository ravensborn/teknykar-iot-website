import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { allowRequest } from '@/lib/rateLimit'

import { visitor } from './support/visitor'

beforeEach(() => {
  vi.useFakeTimers()
})
afterEach(() => {
  vi.useRealTimers()
})

const minute = 60_000

describe('the per-visitor limit', () => {
  it('allows the limit, refuses the next request, and allows again once the window has passed', async () => {
    visitor.headers = { 'x-forwarded-for': '198.51.100.1' }

    expect(await allowRequest('window', 2, 10 * minute)).toBe(true)
    vi.advanceTimersByTime(4 * minute)
    expect(await allowRequest('window', 2, 10 * minute)).toBe(true)
    expect(await allowRequest('window', 2, 10 * minute)).toBe(false)

    // 10 minutes after the first request only the second still counts.
    vi.advanceTimersByTime(6 * minute)
    expect(await allowRequest('window', 2, 10 * minute)).toBe(true)
    expect(await allowRequest('window', 2, 10 * minute)).toBe(false)
  })

  it('does not extend the wait when a blocked visitor keeps trying', async () => {
    visitor.headers = { 'x-forwarded-for': '198.51.100.2' }
    expect(await allowRequest('retry', 1, 10 * minute)).toBe(true)

    for (let i = 0; i < 9; i++) {
      vi.advanceTimersByTime(minute)
      expect(await allowRequest('retry', 1, 10 * minute)).toBe(false)
    }
    vi.advanceTimersByTime(minute)
    expect(await allowRequest('retry', 1, 10 * minute)).toBe(true)
  })

  it('counts each form and each visitor separately', async () => {
    visitor.headers = { 'x-forwarded-for': '198.51.100.3' }
    expect(await allowRequest('contact-form', 1, minute)).toBe(true)
    expect(await allowRequest('contact-form', 1, minute)).toBe(false)
    expect(await allowRequest('other-form', 1, minute)).toBe(true)

    visitor.headers = { 'x-forwarded-for': '198.51.100.4' }
    expect(await allowRequest('contact-form', 1, minute)).toBe(true)
  })

  it('reads the visitor address from Cloudflare first, then the first forwarded address, then the proxy', async () => {
    const blockedFor = async (headers: Record<string, string>) => {
      visitor.headers = headers
      return !(await allowRequest('address', 1, minute))
    }

    expect(await blockedFor({ 'cf-connecting-ip': '203.0.113.5', 'x-forwarded-for': '10.0.0.1' })).toBe(false)
    expect(await blockedFor({ 'cf-connecting-ip': '203.0.113.5', 'x-forwarded-for': '10.0.0.2' })).toBe(true)
    // The forwarded header lists the visitor first and proxies after it.
    expect(await blockedFor({ 'x-forwarded-for': '203.0.113.6, 10.0.0.1' })).toBe(false)
    expect(await blockedFor({ 'x-forwarded-for': '203.0.113.6, 10.0.0.9' })).toBe(true)
    expect(await blockedFor({ 'x-real-ip': '203.0.113.7' })).toBe(false)
    expect(await blockedFor({ 'x-real-ip': '203.0.113.7' })).toBe(true)
    // With no address at all, such visitors share one limit.
    expect(await blockedFor({})).toBe(false)
    expect(await blockedFor({})).toBe(true)
  })
})

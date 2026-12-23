import config from '@payload-config'
import { REST_DELETE, REST_GET, REST_PATCH, REST_POST } from '@payloadcms/next/routes'

const handlers = { GET: REST_GET(config), POST: REST_POST(config), PATCH: REST_PATCH(config), DELETE: REST_DELETE(config) }

type Options = {
  /** Sent as JSON, or as a form when it is FormData, as the admin sends uploads. */
  body?: unknown
  /** The token of a signed-in member of staff. */
  token?: string
  headers?: Record<string, string>
}

/** A request to the site's public REST API, as a browser or a script on the internet would send it. */
export async function request(method: keyof typeof handlers, path: string, { body, token, headers: extra }: Options = {}) {
  const url = new URL(`http://localhost/api${path}`)
  const headers = new Headers(extra)
  const form = body instanceof FormData
  if (body && !form) headers.set('content-type', 'application/json')
  if (token) headers.set('authorization', `JWT ${token}`)
  const sent = new Request(url, { method, headers, body: form ? body : body ? JSON.stringify(body) : undefined })
  return handlers[method](sent, { params: Promise.resolve({ slug: url.pathname.replace('/api/', '').split('/').map(decodeURIComponent) }) })
}

/** The same, for answers that are JSON. */
export async function call(...args: Parameters<typeof request>) {
  const response = await request(...args)
  const text = await response.text()
  return { status: response.status, body: text ? JSON.parse(text) : null }
}

export const login = async (email: string, password: string) => (await call('POST', '/users/login', { body: { email, password } })).body.token as string

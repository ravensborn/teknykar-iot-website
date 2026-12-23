import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { type ContactState, sendMessage } from '@/app/(frontend)/[locale]/contact/actions'
import { contactTopic, contactTopics } from '@/lib/contactTopics'

import { payload, resetDatabase } from './support/db'
import { visitor } from './support/visitor'

beforeEach(resetDatabase)
afterEach(() => {
  vi.restoreAllMocks()
})

const idle: ContactState = { status: 'idle' }
const typed = { name: 'Omar Ali', email: 'omar@example.com', phone: '+9647501234567', topic: 'sensors', message: 'Can you monitor a cold store?' }
const form = (values: Record<string, string> = {}) => {
  const data = new FormData()
  for (const [key, value] of Object.entries({ ...typed, ...values })) data.set(key, value)
  return data
}
const messages = async () => (await (await payload()).find({ collection: 'messages', sort: 'createdAt', limit: 100 })).docs

describe('the contact form', () => {
  it('saves the message as unread, without the spaces around what was typed', async () => {
    expect(await sendMessage(idle, form({ name: '  Omar Ali  ', email: ' omar@example.com ' }))).toEqual({ status: 'sent' })

    expect(await messages()).toMatchObject([{ ...typed, read: false }])
  })

  it('saves a message under every topic the form offers, and an unknown topic as the first one', async () => {
    for (const value of contactTopics) {
      visitor.reset()
      expect(await sendMessage(idle, form({ topic: value }))).toEqual({ status: 'sent' })
    }
    visitor.reset()
    expect(await sendMessage(idle, form({ topic: 'made-up' }))).toEqual({ status: 'sent' })

    expect((await messages()).map((m) => m.topic)).toEqual([...contactTopics, contactTopics[0]])
  })

  it('notes the language of the page, so staff know which one to answer in', async () => {
    for (const locale of ['en', 'ku', 'ar'] as const) {
      visitor.locale = locale
      expect(await sendMessage(idle, form())).toEqual({ status: 'sent' })
    }
    expect((await messages()).map((m) => m.language)).toEqual(['en', 'ku', 'ar'])
  })

  it('accepts a message without a phone number', async () => {
    expect(await sendMessage(idle, form({ phone: '' }))).toEqual({ status: 'sent' })
    expect(await messages()).toHaveLength(1)
  })

  it('names each missing field, keeps what was typed and saves nothing', async () => {
    expect(await sendMessage(idle, form({ name: ' ', email: '', message: '\n' }))).toEqual({
      status: 'invalid',
      errors: { name: 'required', email: 'required', message: 'required' },
      values: { ...typed, name: '', email: '', message: '' },
    })
    expect(await sendMessage(idle, new FormData())).toMatchObject({ status: 'invalid', errors: { name: 'required', email: 'required', message: 'required' } })
    expect(await messages()).toEqual([])
  })

  // Payload refuses to save these. The form has to say the address is wrong, not that sending failed.
  it.each(['omar', 'omar@example', 'omar@@example.com', 'omar ali@example.com', 'omar..ali@example.com', '.omar@example.com', 'omar.@example.com', 'omar@-example.com', 'omar@example.c', 'omar,ali@example.com', `${'o'.repeat(250)}@example.com`])(
    'asks for a valid email address instead of "%s"',
    async (email) => {
      expect(await sendMessage(idle, form({ email }))).toEqual({ status: 'invalid', errors: { email: 'invalidEmail' }, values: { ...typed, email } })
      expect(await messages()).toEqual([])
    },
  )

  it.each(["omar.o'neil+iot@mail.example.co.uk", 'OMAR@EXAMPLE.COM', '1@2.krd', `${'o'.repeat(242)}@example.com`])('saves a message from %s with the whole address', async (email) => {
    expect(await sendMessage(idle, form({ email }))).toEqual({ status: 'sent' })
    expect((await messages())[0].email.toLowerCase()).toBe(email.toLowerCase())
  })

  it('tells a bot that filled the hidden field it worked, and saves nothing', async () => {
    expect(await sendMessage(idle, form({ website: 'https://spam.example' }))).toEqual({ status: 'sent' })
    expect(await messages()).toEqual([])
  })

  it('cuts very long text instead of failing', async () => {
    expect(await sendMessage(idle, form({ name: 'n'.repeat(300), phone: '1'.repeat(80), message: 'm'.repeat(6000) }))).toEqual({ status: 'sent' })

    const [saved] = await messages()
    expect([saved.name.length, saved.phone?.length, saved.message.length]).toEqual([200, 50, 5000])
  })

  it('stops one visitor after 5 messages in 10 minutes, keeps what they typed, and lets other visitors through', async () => {
    // A refused form does not use up one of the five.
    await sendMessage(idle, form({ email: 'omar' }))
    for (let i = 0; i < 5; i++) expect((await sendMessage(idle, form())).status).toBe('sent')
    expect(await sendMessage(idle, form())).toEqual({ status: 'limited', values: typed })

    visitor.headers = { 'x-forwarded-for': '192.0.2.99' }
    expect((await sendMessage(idle, form())).status).toBe('sent')
    expect(await messages()).toHaveLength(6)
  })

  it('answers "failed" and keeps what was typed when the message cannot be saved', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.spyOn(await payload(), 'create').mockRejectedValueOnce(new Error('database went away'))

    expect(await sendMessage(idle, form())).toEqual({ status: 'failed', values: typed })
  })
})

describe('the topic in a link to the contact page', () => {
  it('picks the named topic, and the first one for anything else', () => {
    for (const value of contactTopics) expect(contactTopic(value)).toBe(value)
    for (const value of [undefined, '', 'made-up', ['platform', 'sensors']]) expect(contactTopic(value)).toBe(contactTopics[0])
  })
})

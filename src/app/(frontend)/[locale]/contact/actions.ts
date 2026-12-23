'use server'

import { getLocale } from 'next-intl/server'

import { type ContactTopic, contactTopic } from '@/lib/contactTopics'
import { getPayloadClient } from '@/lib/data'
import { allowRequest } from '@/lib/rateLimit'

type Field = 'name' | 'email' | 'message'

export type ContactState = {
  status: 'idle' | 'sent' | 'invalid' | 'limited' | 'failed'
  errors?: Partial<Record<Field, 'required' | 'invalidEmail'>>
  values?: Record<Field | 'phone', string> & { topic: ContactTopic }
}

// The same rule as Payload's email field, which refuses to save anything else. 254 characters is the longest a real address can be.
const emailPattern =
  /^(?=.{1,254}$)(?!.*\.\.)[\w!#$%&'*+/=?^`{|}~-](?:[\w!#$%&'*+/=?^`{|}~.-]*[\w!#$%&'*+/=?^`{|}~-])?@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)*\.[a-z]{2,}$/i

export async function sendMessage(_prev: ContactState, form: FormData): Promise<ContactState> {
  const value = (key: string) => String(form.get(key) ?? '').trim()
  const values = {
    name: value('name'),
    email: value('email'),
    phone: value('phone'),
    topic: contactTopic(value('topic')),
    message: value('message'),
  }

  // Bots fill the hidden field; pretend it worked.
  if (value('website')) return { status: 'sent' }

  const errors: ContactState['errors'] = {}
  if (!values.name) errors.name = 'required'
  if (!values.email) errors.email = 'required'
  else if (!emailPattern.test(values.email)) errors.email = 'invalidEmail'
  if (!values.message) errors.message = 'required'
  if (Object.keys(errors).length) return { status: 'invalid', errors, values }

  if (!(await allowRequest('contact', 5, 10 * 60_000))) return { status: 'limited', values }

  try {
    const payload = await getPayloadClient()
    await payload.create({
      collection: 'messages',
      overrideAccess: true,
      data: {
        ...values,
        name: values.name.slice(0, 200),
        phone: values.phone.slice(0, 50),
        message: values.message.slice(0, 5000),
        // So staff know which language to answer in.
        language: await getLocale(),
      },
    })
    return { status: 'sent' }
  } catch (error) {
    console.error('Saving contact message failed', error)
    return { status: 'failed', values }
  }
}

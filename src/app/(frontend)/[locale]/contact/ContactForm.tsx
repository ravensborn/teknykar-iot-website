'use client'

import { useTranslations } from 'next-intl'
import { useActionState, useEffect, useRef } from 'react'

import { type ContactTopic, contactTopics } from '@/lib/contactTopics'

import { type ContactState, sendMessage } from './actions'

// text-base: an iPhone zooms the whole page in when a field with text under 16px is tapped.
const inputClass =
  'mt-1.5 block min-h-12 w-full rounded-sm border border-muted bg-white px-4 py-2.5 text-base text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/25 aria-invalid:border-error'
const labelClass = 'block font-medium text-ink'

export function ContactForm({ topic }: { topic: ContactTopic }) {
  const t = useTranslations('contact.form')
  const [state, action, pending] = useActionState<ContactState, FormData>(sendMessage, { status: 'idle' })
  const form = useRef<HTMLFormElement>(null)
  const thanks = useRef<HTMLParagraphElement>(null)

  // The answer appears above the button, often off a phone's screen: go to the first field to correct, or to the thank-you text.
  useEffect(() => {
    const field = form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')
    field?.focus({ preventScroll: true })
    ;(field?.closest('label') ?? thanks.current)?.scrollIntoView({ block: 'center' })
  }, [state])

  if (state.status === 'sent') {
    return (
      <p ref={thanks} role="status" className="border-s-3 border-ok bg-surface p-6 text-lg font-medium text-ink">
        {t('sent')}
      </p>
    )
  }

  const field = (name: 'name' | 'email' | 'message') => ({
    name,
    defaultValue: state.values?.[name],
    required: true,
    className: inputClass,
    'aria-invalid': Boolean(state.errors?.[name]) || undefined,
    'aria-describedby': state.errors?.[name] ? `${name}-error` : undefined,
  })
  const error = (name: 'name' | 'email' | 'message') =>
    state.errors?.[name] && (
      <span id={`${name}-error`} className="mt-1 block text-sm font-normal text-error">
        {t(state.errors[name])}
      </span>
    )
  const chosen = state.values?.topic ?? topic
  const problem = { invalid: 'check', limited: 'limit', failed: 'failed', idle: null }[state.status] as 'check' | 'limit' | 'failed' | null

  return (
    <form ref={form} action={action} noValidate className="space-y-5">
      {/* Hidden from people; bots that fill it are ignored. */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

      <div className="grid gap-5 sm:grid-cols-2">
        <label className={labelClass}>
          {t('name')}
          <input {...field('name')} autoComplete="name" />
          {error('name')}
        </label>
        <label className={labelClass}>
          {t('email')}
          <input {...field('email')} type="email" autoComplete="email" dir="ltr" />
          {error('email')}
        </label>
        <label className={labelClass}>
          {t('phone')}
          <input name="phone" type="tel" autoComplete="tel" dir="ltr" defaultValue={state.values?.phone} className={inputClass} />
        </label>
        <label className={labelClass}>
          {t('topic')}
          {/* The key redraws the list after a refused form, which would otherwise jump back to its first choice. */}
          <select key={chosen} name="topic" defaultValue={chosen} className={inputClass}>
            {contactTopics.map((value) => (
              <option key={value} value={value}>
                {t(`topics.${value}`)}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label className={labelClass}>
        {t('message')}
        <textarea {...field('message')} rows={6} />
        {error('message')}
      </label>

      {problem && (
        <p role="alert" className="text-error">
          {t(problem)}
        </p>
      )}

      <button type="submit" disabled={pending} className="btn-primary w-full disabled:opacity-60 sm:w-auto">
        {pending ? t('sending') : t('send')}
      </button>
    </form>
  )
}

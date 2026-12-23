/** What a message is about. A link such as /contact?topic=platform picks one in advance. */
export const contactTopics = [
  { value: 'project', label: 'A new IoT project' },
  { value: 'platform', label: 'The Teknykar platform and packages' },
  { value: 'sensors', label: 'Sensors and gateways' },
  { value: 'support', label: 'Help with an existing system' },
  { value: 'other', label: 'Something else' },
] as const

export type ContactTopic = (typeof contactTopics)[number]['value']

/** The topic with this value, or the first one when there is no such topic. */
export function contactTopic(value: unknown): ContactTopic {
  return contactTopics.find((t) => t.value === value)?.value ?? 'project'
}

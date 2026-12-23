/** What a message is about. A link such as /contact?topic=platform picks one in advance. The names are in src/messages under contact.form.topics. */
export const contactTopics = ['project', 'platform', 'sensors', 'support', 'other'] as const

export type ContactTopic = (typeof contactTopics)[number]

/** The topic with this value, or the first one when there is no such topic. */
export function contactTopic(value: unknown): ContactTopic {
  return contactTopics.find((topic) => topic === value) ?? 'project'
}

// The fixed services, in the order they are shown. Their texts are in src/messages/en.json under services.items,
// and each one's photo is public/images/services/<slug>.webp.
export const services = ['consulting', 'sensors', 'connectivity', 'development', 'security', 'training'] as const

export type Service = (typeof services)[number]

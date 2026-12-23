import type { Metadata } from 'next'

// Fixed company details used by the header, footer, contact page and structured data.
export const site = {
  name: 'Teknykar IoT',
  url: process.env.SITE_URL || 'http://localhost:4400',
  phone: '+9647503807676',
  phoneLabel: '+964 750 380 7676',
  salesEmail: 'sales@teknykar.com',
  infoEmail: 'info@teknykar.com',
  mapUrl: 'https://www.google.com/maps/search/?api=1&query=Khabat+Street+Ankawa+Erbil',
  // The partner store that sells hardware; this site sells nothing itself.
  storeUrl: 'https://everythingiot.net',
  socials: {
    LinkedIn: 'https://www.linkedin.com/company/teknykar-iot',
    Facebook: 'https://www.facebook.com/teknykar2023',
    Instagram: 'https://www.instagram.com/teknykar_iot',
    YouTube: 'https://www.youtube.com/@Teknykar-IOT',
  },
}

/** Title, description, canonical address and Open Graph for a page. */
export function pageMetadata({
  path,
  title,
  description,
  image,
  type = 'website',
}: {
  path: string
  title: string
  description?: string | null
  image?: string | null
  type?: 'website' | 'article'
}): Metadata {
  return {
    title,
    description: description ?? undefined,
    alternates: { canonical: path },
    openGraph: {
      type,
      siteName: site.name,
      title,
      description: description ?? undefined,
      locale: 'en_US',
      url: path,
      images: [image || '/images/og-default.jpg'],
    },
  }
}

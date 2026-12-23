// Addresses from the old site and where their content lives now. next.config.ts answers them with a 301.

const outcomes = {
  'business-growth': 'growth',
  sustainability: 'sustainability',
  performance: 'performance',
  'advanced-analytics': 'analytics',
  'customer-insights': 'customers',
  organization: 'operations',
}

export const legacyRedirects: Record<string, string> = {
  '/contact-us': '/contact',
  '/privacy-and-policy': '/privacy',
  '/terms-and-conditions': '/terms',
  '/iot-platform/teknykar-platform': '/platform',
  '/iot-platform/teknykar-lns': '/platform/lns',
  '/services/lns': '/platform/lns',
  '/services/web-application': '/platform#apps',
  '/services/mobile-application': '/platform#apps',
  '/services/connection': '/services/connectivity',
  '/services/iot-sensors': '/services/sensors',
  '/services/iot-development': '/services/development',
  ...Object.fromEntries(
    Object.entries(outcomes).flatMap(([old, id]) => [
      [`/differences/${old}`, `/why-iot#${id}`],
      // The old sitemap listed these pages under /services by mistake.
      [`/services/${old}`, `/why-iot#${id}`],
    ]),
  ),
}

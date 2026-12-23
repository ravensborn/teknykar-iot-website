import { defineConfig } from 'vitest/config'

// Tests run against a real, throwaway Postgres database; see docker-compose.test.yml.
export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    environment: 'node',
    include: ['tests/**/*.test.{ts,tsx}'],
    setupFiles: ['tests/support/setup.ts'],
    // next-intl imports 'next/navigation' without the file extension, which only resolves when Vitest processes it.
    server: { deps: { inline: ['next-intl'] } },
    // Every file shares the one test database, so files run one after another.
    fileParallelism: false,
    testTimeout: 30_000,
    hookTimeout: 120_000,
    coverage: {
      provider: 'v8',
      // The server side of the site, and the pages and parts that show what staff publish. Fixed pages are left out.
      include: [
        'src/access.ts',
        'src/fields.ts',
        'src/storage.ts',
        'src/payload.config.ts',
        'seed/*.ts',
        'src/collections/**',
        'src/lib/**',
        'src/app/sitemap.ts',
        'src/app/robots.ts',
        // The stars stand for the route group and the language, whose brackets would otherwise be read as a pattern.
        'src/app/*/*/contact/{actions.ts,page.tsx}',
        'src/app/*/*/{articles,projects}/**',
        'src/app/*/*/{faq,platform}/page.tsx',
        'src/app/*/*/page.tsx',
        'src/components/EntryBody.tsx',
        'src/components/JsonLd.tsx',
        'src/components/admin/DashboardSummary.tsx',
      ],
      reporter: ['text'],
    },
  },
})

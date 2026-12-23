// The tests create and drop tables, so they refuse to start on any database that isn't
// the throwaway one, and never with a storage bucket set.
const database = (() => {
  try {
    return new URL(process.env.DATABASE_URL ?? '').pathname.slice(1)
  } catch {
    return ''
  }
})()
if (!database.endsWith('_test')) {
  throw new Error(`Tests only run on a database whose name ends in _test, not "${database}". Use docker-compose.test.yml.`)
}
if (process.env.S3_BUCKET) throw new Error('Tests must not run with S3_BUCKET set.')

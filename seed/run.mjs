// Runs the seeder (seed/seed.ts) through the running site, in the app container:
//   dev:        docker compose exec app npm run seed
//   production: node seed/run.mjs
// The site only accepts the request with its own PAYLOAD_SECRET.
const port = process.env.PORT || '3000'

const response = await fetch(`http://127.0.0.1:${port}/api/seed`, {
  method: 'POST',
  headers: { Authorization: `Bearer ${process.env.PAYLOAD_SECRET}` },
})
const result = await response.json().catch(() => ({}))
if (!response.ok) {
  console.error(`Seeding failed (${response.status}): ${result.error ?? 'no details, see the site log'}`)
  process.exit(1)
}
for (const line of result.done) console.log(line)

# Teknykar IoT website

The new teknykar.com: Teknykar's services, IoT platform and contact form, in English at `/`, Kurdish at `/ku` and Arabic at `/ar`.

It is built with Next.js 16, Payload CMS 3 as the admin at `/admin`, PostgreSQL and Tailwind CSS, and runs in Docker.
The site has no store and sends no email: contact messages appear in the admin.

- `docker-compose.yml`: local development on http://localhost:4400, reachable only from this machine. Copy `.env.example` to `.env`, then run `docker compose up -d`.
  Fill an empty database with the first content: `docker compose exec app npm run seed`.
- `docker-compose.test.yml`: the tests. Run `docker compose -f docker-compose.test.yml run --rm test`.
  Add `npm run test:coverage` for the coverage table, or `npm run typecheck` to check the types.
- `docker-compose.prod.yml`: production on Dokploy.

Fixed page texts are in `src/messages`, one file per language, the legal pages in `src/content/legal` in the same way, and the colours in `src/app/(frontend)/globals.css`.
Projects, articles, partners and the FAQ are managed in the admin. Projects and Articles join the menu once something is published in them.
Their texts have a version per language, chosen at the top of the admin; a text without a translation shows in English.

After changing a collection, create a migration, or the live site will miss the change:
`docker compose -f docker-compose.test.yml run --rm test npx payload migrate:create <name>`

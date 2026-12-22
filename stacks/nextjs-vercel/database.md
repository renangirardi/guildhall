# Stack profile: Next.js on Vercel — Database

> Read when: the Quest has a server-side database.
> Rules it serves: Data Guild.

## Database and ORM
- **Vercel Postgres** (built on Neon): linked to the Vercel project, it
  fills in the connection string by itself and supports an isolated
  database branch per PR, matching the preview per PR.
- **Prisma** is the ORM and migration tool. The schema lives in
  `schema.prisma`; the generated TypeScript client keeps `/lib` type-safe
  against it.
- Naming: map models and fields to `snake_case` with `@@map`/`@map`.
  `updated_at` may use Prisma's `@updatedAt`.
> Enforcement: automated (custom) — a schema lint script checks every
> model for `id`, `created_at`, `updated_at` and the `snake_case` mapping.

## Migrations
- Edit `schema.prisma`, run `prisma migrate dev`, and commit the
  generated folder in `/prisma/migrations` in the same PR. Prisma
  generates no down-migration.
- `prisma migrate deploy` is the CI/CD job that applies them. On a
  preview it runs against that PR's database branch.
> Enforcement: automated (custom) — CI checks that `/prisma/migrations`
> is committed whenever `schema.prisma` changed in the same PR.

## Backup, healthcheck and secret
- Neon includes automatic point-in-time recovery, also on the free tier.
- The scaffold adds the database check to `/api/health` whenever a Prisma
  schema is present.
- `DATABASE_URL` is filled in by the integration, per environment. That is
  the expected path, not a manual copy into the dashboard.

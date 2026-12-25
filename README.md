# Living Waters International

An initial Next.js foundation for the ministry platform. This is not yet a production-ready CMS or a complete implementation of the supplied brief. See [progress and architecture](docs/PROGRESS.md) for scope and outstanding work.

## Local development

Install Node.js 20.9 or later, run `npm install`, then `npm run dev`. Open http://localhost:3000. Run `npm test`, `npm run lint`, `npm run typecheck`, and `npm run build` for checks.

## Editorial setup

Create a Supabase project and apply the SQL migrations in `supabase/migrations` in filename order. For a new project where none of these migrations have been run, `supabase/bootstrap.sql` combines them in a single transaction for the SQL Editor. It must only be run once, and SQL Editor execution does not register the migration history used by the Supabase CLI. Do not run both the bootstrap and the individual migrations. Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` to the project's URL and publishable key. The legacy `NEXT_PUBLIC_SUPABASE_ANON_KEY` remains supported when no publishable key is configured. These public values are protected by row-level security; never put a secret or service role key in a `NEXT_PUBLIC_` variable. Create an email/password user in Supabase Authentication, confirm the user's email, then execute the following in the Supabase SQL editor, replacing the UUID with that user's ID:

```sql
insert into public.profiles (id, display_name)
values ('USER-UUID-HERE', 'Administrator') on conflict (id) do nothing;
insert into public.user_roles (user_id, role_id)
select 'USER-UUID-HERE'::uuid, id from public.roles where name = 'super_admin'
on conflict do nothing;
```

Visit `/admin` and sign in. Editors can create and update plain-text articles, devotionals and news, and archive records. Publication times are entered in UTC. Drafts and future-dated records are hidden by database policies. Sessions expire after at most one hour; sign in again when prompted. Restrict Supabase's auth settings and protect administrator accounts; MFA and full administration are not yet implemented. Never commit secrets. The migrations cover only the editorial foundation; review policies and configure backups before applying them. Official ministry content and contact information must be supplied before publication.

After applying the events migration, authorized editors can also create and edit programmes at `/admin/events`. Enter start, end and publication times in UTC; choose an IANA time zone such as `Africa/Lagos` for public display. Published and released programmes appear on `/events` and the homepage. Event registration and confirmation emails are not yet available. The events workflow and row-level policies must be tested against the configured project before use.

The private media library at `/admin/media` uses a dedicated Storage bucket. For an existing project with migrations 001–004 already applied, run `supabase/setup-media.sql` once in the SQL Editor; it stops rather than reuse an existing bucket. New projects can use the updated `bootstrap.sql` instead. The library allows authorized content editors to upload selected image, audio, video and PDF types up to 50 MiB directly to Storage and download them using short-lived links. All content editors can access the same files. Uploads are private and are not published as sermons, event artwork or galleries automatically. Do not use this bucket for pastoral records or purchased digital books. MIME and size limits are enforced, but file contents are not scanned or verified; use trusted files. Uploads and permissions must be verified end to end before relying on this module.

## Vercel deployment

Import `jerr001/living-waters-intl` into Vercel as a Next.js project, select the `main` branch, and deploy with the default build settings (`npm run build`). Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` to the Vercel project's environment variables before deploying the editorial features; redeploy after changing them. The public site can render its unconfigured state without these variables. Set `NEXT_PUBLIC_SITE_URL` to the final HTTPS origin when known. Configure the custom domain and Supabase Auth URL settings in their respective dashboards. The site is a foundation: giving, event registration, pastoral forms and commerce remain unavailable until implemented and reviewed.

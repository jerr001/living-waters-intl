# Living Waters International

An initial Next.js foundation for the ministry platform. This is not yet a production-ready CMS or a complete implementation of the supplied brief. See [progress and architecture](docs/PROGRESS.md) for scope and outstanding work.

## Local development

Install Node.js 20.9 or later, run `npm install`, then `npm run dev`. Open http://localhost:3000. Run `npm run lint`, `npm run typecheck`, and `npm run build` for checks.

Copy `.env.example` to `.env.local` when integrations are implemented. Never commit secrets. The SQL migration is a preliminary schema, not a complete Supabase setup; review policies and configure backups before applying it. Official ministry content and contact information must be supplied before publication.

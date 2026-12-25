# Implementation plan and progress

The supplied brief describes a multi-phase production platform. The editorial foundation now supports Supabase sign-in and role-authorized plain-text publication management when configured. Payment and pastoral data collection remain unavailable.

## Foundation implemented
- Next.js App Router, strict TypeScript, responsive visual system, navigation and public landing page.
- Official supplied logo, informational routes and explicit empty states.
- Initial database design and configuration inventory below.
- Supabase-backed article, devotional and news publishing with draft, scheduled, published and archived states; public homepage feed and individual reading pages.
- Protected editorial admin using Supabase Auth and database-enforced role checks; one-hour maximum session without refresh.
- Programme creation and editing, scheduled publication, public event pages, upcoming listings and a limited past-programme archive. These require migration `202612250003_events.sql` and have not yet been tested against a configured Supabase project.
- Public title search for articles, devotionals, news and programmes. Search uses anonymous database permissions and needs a configured database and events migration; additional content types and full-text indexing remain outstanding.
- UTC parsing for publication and programme dates, with unit tests for timezone interpretation and invalid calendar dates.
- Supports Supabase publishable keys and legacy anon keys. The supplied project's Auth health endpoint responds successfully, publication and event tables respond through the public API, and the user reported setting up an administrator. Production sign-in was confirmed by the user.
- A private shared media-library implementation with direct signed uploads and administrator-only downloads is prepared. The separate Storage migration still needs to be applied to the existing project, and upload, download and access-denial flows need end-to-end verification. See the README for limitations.

## Route plan
- Public: `/`, `/about`, `/media`, `/events`, `/articles`, `/bookstore`, `/get-involved`, `/give`, `/privacy`, `/terms`.
- Future public detail routes: `/media/audio/[slug]`, `/media/video/[slug]`, `/events/[slug]`, `/articles/[slug]`, `/bookstore/[slug]`, `/gallery/[slug]` and `/search`.
- Future private routes: `/admin` and protected management modules, plus server-side payment and webhook endpoints.

## Data design
The first migration establishes roles, profiles, site settings and editorial content with restrictive row-level security. Subsequent migrations must add normalized media, events and registrations, products and variants, orders and payments, giving, consent-based pastoral workflows, subscriptions, and audit records. All public queries must enforce published status and publication time. Sensitive submissions, finance, and unpublished records must never use public policies. Service credentials must remain server-side.

## Configuration required
Supabase project URL, anonymous key, server-only service role key and storage buckets; a verified site domain; official copy and imagery; YouTube channel settings; Flutterwave credentials and webhook secret; Resend API key and verified sender. Do not deploy donation or payment flows before independent security review and end-to-end verification.

## Outstanding work
Most CMS modules, MFA and session refresh, media publishing, real content, forms and consent workflows, event registration, commerce, payments, email, full search coverage, analytics, PWA, accessibility audit and automated workflow tests remain to be built. The media library is limited to 100 listed items and 50 MiB per upload; it lacks asset deletion, editing, scanning, alternate text, resumable uploads and connections to published pages. Programme listings are limited to 100 upcoming and 100 past records, without pagination; registration, artwork, speakers, calendar links and recurring programmes are not yet implemented. The editorial module does not yet support rich text, categories, images, deletion, audit logs or a visual homepage editor. The design uses CSS rather than the requested Tailwind and does not yet include Framer Motion, React Hook Form or Zod. No phase is declared complete.

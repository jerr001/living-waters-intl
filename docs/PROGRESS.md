# Platform progress

The site is a working editorial foundation, not yet the complete platform described in the original brief. The ministry administrator has confirmed sign-in and publishing a homepage image. Other production workflows and permissions need individual end-to-end verification.

## Available

- Responsive public website, fixed navigation and ministry contact details.
- Supabase-authenticated content dashboard, with database-enforced editor checks and draft, scheduled, published and archived statuses.
- Plain-text articles, devotionals and news with individual public pages.
- Events with dates, time zones, venues, descriptions, flyers and captions; the three most recently created released events appear on the homepage; event pages offer calendar downloads and opt-in registration after migration 011.
- Private media library with authorized uploads, and selected media published as homepage and About images, event flyers, sermon recordings, book covers or gallery items.
- Homepage hero, welcome, connection and giving text and buttons; contact details; and About page text and image editing.
- Audio/video sermon listings including manually added YouTube videos (after migration 009), individual gallery images with captions, and book listings with external Amazon, Selar and other checkout links.
- Devotional likes and comments, with editor approval before comments are public (migration 010). Likes are limited per browser, not verified per person; rate limits are basic and require production verification.
- Public title search for released articles, events, sermons and books. Results link to the relevant public page or section.
- Unit tests for date parsing, upload metadata, checkout URL validation, search query validation, calendar output, YouTube URL and devotional input validation, and Supabase headers.

## Configuration and verification

- The existing production project was reported to have migrations through 011 applied in the SQL Editor, including the event registration setup. SQL Editor execution does not register Supabase CLI migration history.
- Confirm each publish workflow on the deployed site, including drafts, scheduled publication, public playback, checkout links and unauthenticated access restrictions. Verify registration consent, privacy, capacity, deletion and role access before relying on the new form.
- Contact information has been supplied; official ministry history, leadership details and remaining copy still need review.
- Configure and verify a final domain, Supabase auth URLs, backup and recovery procedures, and access controls for all administrators.

## Outstanding work

- Event confirmation emails, registration exports and stronger spam prevention; contact and pastoral forms; testimonies and moderation; discipleship, volunteer and partnership workflows.
- On-site commerce and giving, orders, inventory, secure payment verification, private digital delivery and transactional emails. External book links do not constitute an integrated checkout.
- YouTube channel and playlist synchronization, livestream integration, sermon series and speakers, albums, persistent playback and media search or deletion. Uploads are limited to 50 MiB and the pickers list the 100 most recent files.
- Rich text, article images, categories, deletion and broader page and navigation editing. Search currently matches titles only and caps article and event results at 20 each and sermon and book results at 40 combined.
- Fine-grained roles, MFA, audit logs, session improvements, rate limits, backups, a security review and workflow-level integration tests.
- Privacy and terms review, SEO coverage, full accessibility and performance review, analytics, newsletter, PWA and updated deployment documentation.

No project phase is declared complete solely on the basis of code existing. Do not collect sensitive pastoral data or launch payment processing before the related access controls and workflows are implemented and verified.

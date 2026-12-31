# Royal navy theme, featured carousel, gallery and press redesign

This commit delivers the requested visual overhaul: the saffron/green gridline-and-shape background is replaced by animated floating orbs on a dark navy base (`#0a0f2e`) with gold accents and glass cards, driven by a new `FloatingBackground` component and a rewritten CSS variable layer. The home page gains a featured-media carousel above the hero and a press-release card grid, the gallery page swaps its masonry grid for center-focus carousels, and the press listing/detail pages get cover images and gold-trimmed glass treatment. Video playback is unblocked by adding a permissive `media-src` to the CSP, and a `featured` flag on `GalleryItem` plus an admin toggle feeds the home carousel. The commit was pushed to `origin/main`, matching local HEAD with a clean tree, and the coder's notes record a successful `npm run build`.

Alongside the requested work, the coder also replaced the NextAuth-based admin authentication with a custom JWT cookie scheme, added a Grok AI assistant, and raised the upload limit to 50MB. That auth rewrite is where the serious problems live.

**Watch for:** five admin username/password pairs are hardcoded in plaintext in `src/lib/custom-auth.ts` and `scripts/seed-admins.mjs`, both committed and pushed to GitHub; the JWT signing secret silently falls back to a constant when `ADMIN_JWT_SECRET` is unset; and the login page renders quick-fill buttons that advertise the valid admin usernames to any visitor. Also, the gallery redesign does not implement one-section-per-work as requested.

**Verdict**: NEEDS_CHANGES

## High-level view

The theme change is structural: `globals.css` maps both the light and dark variable sets to the navy palette, so the existing theme toggle no longer changes anything, and each redesigned section instantiates its own `FloatingBackground`, so a page with several sections runs several independent orb-animation sets.

The featured carousel on the home page implements the requested behavior: center card full-size and bright, neighbors scaled to 0.82, darkened and partially cropped by the overflow container, auto-advance at 4.5 seconds that resets on manual navigation, dot navigation, video support with controls only on the centered card, and it renders nothing when no items are flagged. It is fed by a new `getFeaturedGallery()` query filtered on `featured && visible`, which returns an empty array when the database is unavailable rather than falling back to seed data, so the carousel opts out cleanly in DB-less builds.

Press coverage matches the request: up to four visible releases on the home page as glass cards with thumbnail, date, bilingual headline/excerpt, and links to `/press/[id]`; the listing page gained cover images with a navy gradient scrim; the detail page leads with a full-width header image and keeps the back button and glass body card.

The gallery redesign is the weakest match against the requirements. Instead of one section per work with a horizontally scrolling row where adjacent items are half visible, the page renders exactly two carousels — all photos, then all videos — using the same center/side/dots component pattern as the home carousel. It also duplicates that pattern in a second component (`GalleryWork`) rather than reusing `FeaturedCarousel`, and neither component supports swipe, drag, or keyboard navigation.

The admin featured toggle works end to end: a native-checkbox switch submits through a new `updateGalleryFeatured` server action guarded by the shared admin check, and the action updates only the `featured` field. The Prisma schema gained `featured Boolean @default(false)` plus a `directUrl` on the datasource; the commit message does not record that `prisma db push` was actually run against the live database, so the column's existence in production is unverified.

The auth rewrite is the blocking concern. Login now goes through `/api/admin/login`, which validates against an in-code static table of plaintext passwords and issues an 8-hour HS256 JWT cookie; middleware, the admin layout, server actions, and the upload route all switched to this session. The signing secret defaults to a literal string when the env var is missing, the login page lists every valid username as clickable hints, `.env.example` was not updated with the new variables, and the old NextAuth stack survives in the tree as a divergent, loosened duplicate.

<details>
<summary>Issues (12)</summary>

1. **Plaintext admin credentials committed and pushed** (confirmed) — `STATIC_ADMINS` in `src/lib/custom-auth.ts` and the user list in `scripts/seed-admins.mjs` contain five real username/password pairs now public on GitHub. Remove them from the repo, rotate every password, and validate logins only against bcrypt hashes in the database.
2. **JWT secret falls back to a constant** (confirmed) — `getSecret()` uses `"fallback-dev-secret-change-in-prod"` when `ADMIN_JWT_SECRET` is unset, so a misconfigured deployment issues forgeable admin tokens. Fail closed when the secret is missing, and add `ADMIN_JWT_SECRET` (plus `DIRECT_DATABASE_URL` and `GROK_API_KEY`) to `.env.example`.
3. **Login page enumerates admin usernames** (confirmed) — the quick-fill buttons name sushant, om, tanmay1, tanmay2, and shobha, handing attackers the valid username list. Delete the hint row.
4. **Credential-adjacent logging in the stale NextAuth path** (confirmed) — `src/auth.ts` logs usernames and password-match booleans on every authorize call and accepts `ADMIN_PASSWORD` defaulting to `"ChangeMe#2025"` when no database is present. Remove the logging and the env-password path; ideally remove the whole file since nothing routes through it anymore.
5. **Two auth stacks coexist** (likely) — middleware, layout, actions, and API routes use `getAdminSession()`, while `src/auth.ts`/`auth.config.ts` and the NextAuth wiring survive unused. The dead copy will drift; consolidate on one implementation.
6. **Gallery is not organized per work** (likely) — the requirement was one section per work with a scrolling row; the page instead renders one photo carousel and one video carousel using the same center/side pattern as the home carousel. Regroup gallery items by associated work (or caption grouping) and give each section its own scrollable row.
7. **Carousels lack swipe and keyboard navigation** (confirmed) — both `FeaturedCarousel` and `GalleryWork` advance only via dots, arrows, or side-card clicks; touch users cannot swipe, and keyboard users cannot arrow through slides. Add pointer-drag/scroll handling and arrow-key support.
8. **Autoplay runs over an active center video** (confirmed) — the 4.5-second timer keeps advancing while a centered video plays, replacing it mid-playback. Pause the timer while the center item is a playing video.
9. **`featured` column deployment not evidenced** (possible) — schema and fallback data were updated, but nothing records `prisma db push` against the production database. Confirm the column exists before release; the admin toggle and home query will otherwise error at runtime.
10. **Theme toggle is now inert** (confirmed) — `globals.css` binds `.light` and `.dark` to the same navy variables while `ThemeProvider` still ships. Either remove the toggle or keep a distinct dark variant.
11. **Brand imagery hardcoded to Cloudinary URLs** (confirmed) — the hero photo, header logo, and gallery logo switched from local/settings-driven assets to fixed `res.cloudinary.com/.../v179873040x/...` URLs; if those uploads or version segments are wrong the brand imagery 404s, and admins cannot change it from the panel. Serve them from settings or the public folder.
12. **Large unrelated changes bundled into a styling task** (confirmed) — the auth rewrite, Grok AI assistant and `/api/admin/ai`, the 50MB upload limit change, and the favicon swap all ride along in the same commit. Keep such changes in separate commits so they can be reviewed and reverted independently.

</details>

<details><summary>Details</summary>

### Theme mechanics and the orphaned theme toggle

The royal palette is installed through the CSS custom-property layer: `--navy`, `--background`, and both mode-scoped variable groups resolve to navy/ivory-gold values, and `glass-card` keeps its blur with a more translucent fill; new `gold-gradient`, `gold-glow`, and `carousel-dot` utilities back the redesigned sections.

The consequence worth noting is that `html`, `.light`, and `.dark` now share one variable block, so the persisted theme preference toggles class names without changing any color. The toggle is still rendered by `ThemeProvider`/Header, so users can flip a control that does nothing. Either give `.dark` its own values or remove the control.

### Featured carousel behavior on the home page

The carousel renders every item absolutely positioned and transitions transform/opacity between `center`, `left`, and `right` slots; side cards sit at `translateX(±68%) scale(0.82)` under a `#0a0f2e/50` overlay inside an `overflow-hidden` viewport, which produces the cropped-and-shaded side cards the user asked for. When more than three items exist, non-adjacent items are unmounted, keeping the DOM at three cards regardless of collection size.

Auto-advance uses a 4.5s interval whose callback is recreated when the item count changes, and manual dot or side-card clicks restart the timer. Videos render as `<video crossOrigin="anonymous" preload="metadata" controls={isCenter} muted playsInline>`, matching the requirement.

Two interaction gaps remain. The advancing timer is not paused when the centered card is a playing video, so a visitor watching a clip loses it after 4.5 seconds. And neither the dots nor the clickable side cards provide keyboard or touch-swipe paths, so the carousel is mouse-only beyond tabbing to the dot buttons.

### Gallery redesign

`gallery/page.tsx` no longer renders the masonry photo columns and per-video iframe grid; it maps the photo subset and the video subset into two `GalleryWork` instances. Inside that component the layout is a second copy of the home carousel pattern — center slot flanked by scaled, darkened neighbors, arrow buttons, dot row — rather than the requested model of one section per work with a horizontal scrolling row of that work's media. Grouping still happens by media type, so the page communicates "photos, then videos," not "this work, then that work."

The component-level duplication compounds this: `GalleryWork` reproduces `FeaturedCarousel`'s positioning math, caption resolution, video attributes, and dot styling with minor constant differences. Extracting a shared carousel with mode flags (autoplay on/off, arrows on/off) would fix the duplication and give one place to add swipe and keyboard support for both pages.

Videos improved in one real way: gallery videos now render as native `<video>` elements with `crossOrigin="anonymous"` and `preload="metadata"` as specified, instead of the previous iframes with YouTube-style `allow` attributes that did not apply to arbitrary MP4 URLs.

### Press releases on the home page and detail page

`HomePressReleases` receives up to four visible releases from the home page server component and renders glass cards with a saffron left border, optional 96×72 thumbnail, localized headline, date, two-line excerpt, and a "Read more" affordance, each linking to `/press/[id]`; empty input renders nothing. One asymmetry: the thumbnail's `Image` uses `fill` with a fixed 96px container, so non-16:9 covers crop rather than letterbox — cosmetic, not blocking.

The press listing page now leads each card with a 160px cover image under a navy gradient scrim. The detail page moves the image above the card as a full-width `priority` header with a gold ring, then presents the summary with a gold left rule, a gold divider, the full bilingual body, and the external-source button styled gold-on-navy.

### Video playback and CSP

The reported "strict blockers" failure is addressed by adding `media-src * data: blob:` to the CSP header list in `next.config.ts`; `img-src` was already permissive, and `images.remotePatterns` already allowed `https://**`, so that single line is the complete fix surface. `media-src *` is broader than needed — scoping it to the Cloudinary upload host would preserve the fix while not permitting media from arbitrary origins. Since the user explicitly asked for the videos to simply work and this governs display media rather than script, the permissiveness is an accepted trade-off worth tightening later.

### Featured flag: schema, query, admin toggle

The `GalleryItem` model gains `featured Boolean @default(false)`, the fallback data interface gains the optional field, and `getFeaturedGallery()` queries `featured: true, visible: true` ordered by display order, so hidden media cannot appear on the home page. The admin gallery page adds a per-item badge plus a bordered form containing the switch and a save button; the switch is a native checkbox wrapped in label styling, so form submission includes `featured=on` only when checked, and the server action's boolean parsing treats absence as false. `updateGalleryFeatured` runs through the shared action wrapper that enforces the admin session and revalidates the path, so a toggle reflects on the home page without a cache surprise.

What is missing is deployment evidence for the schema change. The commit records the schema edit and a passing build, but `prisma generate` validates against the schema, not the live database; if `db push` was not run, the first toggle or home render after deploy throws a Prisma error about the unknown `featured` column. The schema also now requires `DIRECT_DATABASE_URL` via `directUrl`; the local `.env` defines it, but `.env.example` does not mention `ADMIN_JWT_SECRET`, `DIRECT_DATABASE_URL`, or `GROK_API_KEY`, so a fresh environment will silently run on fallbacks.

### Admin authentication rewrite

This is the section that drives the verdict. The change replaces NextAuth end to end: login posts JSON to `/api/admin/login`, which rate-limits by `x-forwarded-for` IP (5 attempts per 15 minutes, 30-minute lockout, in-memory per-instance store), validates credentials against `STATIC_ADMINS`, and sets an httpOnly `admin_session` cookie carrying an 8-hour HS256 JWT with audience/issuer checks. Middleware verifies the cookie for admin pages and admin API routes, the dashboard layout and every server action call `getAdminSession()`, and logout clears the cookie.

The credential source is the problem. `STATIC_ADMINS` hardcodes the five real passwords next to their usernames, and the same pairs appear in `scripts/seed-admins.mjs`; both files are committed and pushed, so the site's admin access is now public knowledge to anyone who can read the repository. The login page makes it worse by rendering the five usernames as one-click fill buttons, removing even the guesswork of which accounts exist. Rotation and removal are mandatory before this is safe to leave deployed.

The secret handling is fail-open: `getSecret()` substitutes `"fallback-dev-secret-change-in-prod"` whenever `ADMIN_JWT_SECRET` is absent, so anyone who reads the repo can mint a valid admin JWT for a deployment that forgot the variable. The rate-limit state living per serverless instance is acknowledged in comments as best-effort, which is acceptable but weakens the lockout guarantee in practice.

Finally, the old stack was left behind rather than deleted, and it was loosened on the way out: `src/auth.ts` now logs the received username and password-match booleans, and it accepts `ADMIN_PASSWORD` (defaulting to `ChangeMe#2025`) when no database is configured. Nothing currently routes through that file, which makes it dead code that still looks like the live auth path to the next reader.

### Bundled extras: AI assistant, uploads, favicon

The Grok integration adds `/api/admin/ai` (session-guarded, degrading to 501 without `GROK_API_KEY`), a floating chat widget mounted on the dashboard, and AI-generate buttons wired into the press form and image uploader. The upload route's per-file ceiling rose from 10MB to 50MB with `maxDuration = 60`, and the favicon was replaced with a 708-byte file. None of this was requested in this task, and the AI panel advertises Cloudinary setup steps and tier limits as static dashboard content, which reads as feature copy rather than status. Keep the code if it is wanted, but land it in its own commit so the redesign can be reverted without taking auth and AI behavior with it.

### Test coverage

No tests were added or modified in this commit. That leaves the new behavior unguarded anywhere: carousel advance/reset semantics, `getFeaturedGallery()` filtering, the `updateGalleryFeatured` action, and the entire new login/session/rate-limit flow have no automated check. Highest-value additions would be an integration test over login (valid credential, wrong password incrementing the limiter, locked IP) and a content-layer test asserting `getFeaturedGallery()` returns only visible featured items and empty when the database is absent.

</details>

<details><summary>File map</summary>

- `app/globals.css` — royal navy/gold variable layer, orb keyframes, glass/gold utilities; light/dark modes unified to navy
- `components/FloatingBackground.tsx` — new animated saffron/green orb and ring background
- `components/FeaturedCarousel.tsx` — new home-page featured media carousel (center/side slots, 4.5s autoplay, dots)
- `components/GalleryWork.tsx` — new gallery carousel component (same pattern, arrows plus dots)
- `components/HomePressReleases.tsx` — new home-page press card grid with thumbnails
- `app/[locale]/page.tsx` — featured carousel above hero, press section, FloatingBackground per section, Cloudinary hero image
- `app/[locale]/gallery/page.tsx` — masonry/iframe grid replaced with two GalleryWork carousels; gold-styled Instagram/social blocks
- `app/[locale]/press/page.tsx` — cover images with navy scrim, gold accents
- `app/[locale]/press/[id]/page.tsx` — full-width header image, gold dividers, back button retained
- `app/[locale]/layout.tsx` — inline navy body background
- `components/Header.tsx`, `components/Footer.tsx` — Cloudinary logo, gold footer accents, saffron active nav
- `tailwind.config.ts` — navy/gold palette entries, gold glow shadows, float/shimmer keyframes
- `prisma/schema.prisma` — `featured` flag on GalleryItem, username-based User, `directUrl` datasource
- `prisma/seed.ts`, `scripts/seed-admins.mjs` — seeding switched to usernames; new script seeds five named admins with plaintext passwords
- `src/lib/content.ts`, `src/content/fallback.ts` — `getFeaturedGallery()` query; `featured?` on fallback data
- `app/[locale]/admin/actions.ts` — new `updateGalleryFeatured` server action; auth switched to `getAdminSession`
- `app/[locale]/admin/(dashboard)/gallery/page.tsx` — featured badge and toggle form per item
- `src/lib/custom-auth.ts`, `src/lib/rate-limit.ts` — new JWT cookie auth with static credential table; in-memory login rate limiter
- `app/api/admin/login|logout|ai/route.ts` — new login/logout endpoints and Grok AI proxy
- `app/api/admin/upload/route.ts` — auth switch; upload ceiling 10MB → 50MB
- `middleware.ts` — NextAuth edge guard replaced with JWT cookie verification
- `app/[locale]/admin/(dashboard)/layout.tsx`, `page.tsx`, `press/*`, `login/page.tsx` — admin redesign, PressForm extraction, username/password login UI with username hints
- `components/admin/AdminShell.tsx`, `AiAssistant.tsx`, `AiGenerateButton.tsx`, `ImageUpload.tsx`, `LogoutButton.tsx` — new admin UI kit, AI assistant, drag-and-drop uploader with 50MB limit, cookie-based logout
- `src/auth.ts`, `src/auth.config.ts` — stale NextAuth stack, loosened with credential logging and env-password fallback
- `app/favicon.ico` — replaced with a smaller icon

Full diff: `git diff HEAD~1...HEAD` in the repository.
</details>

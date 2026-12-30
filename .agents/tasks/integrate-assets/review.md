# Review: integrate-assets

**Verdict: APPROVED**

## Evidence

### Requirement 1 — Hero photo and header logo

`app/[locale]/page.tsx` (line ~56): BJP letter avatar div replaced with `<Image src="/hero-photo.jpg" width={96} height={96} className="h-full w-full object-cover" priority />` inside a 96×96 `rounded-full overflow-hidden ring-4 ring-saffron/60 shadow-lg` div. Matches spec.

`components/Header.tsx` (line ~32): BJP letter span replaced with `<Image src="/shobha-logo.jpg" width={48} height={48} className="h-12 w-auto object-contain rounded-full ring-1 ring-saffron/60" />`. Height `h-12` = 48px. Matches spec.

Both asset files committed to `public/`: `hero-photo.jpg` (9316 bytes) and `shobha-logo.jpg` (9316 bytes, same binary blob as the source logo). Files are present and non-empty; identical content is an asset choice, not a code defect.

### Requirement 2 — fallback.ts

All six specified keys confirmed in `src/content/fallback.ts`:

| Key | Value |
|---|---|
| `hero.imageUrl` | `/hero-photo.jpg` |
| `hero.logoUrl` | `/shobha-logo.jpg` |
| `social.facebook` | `https://www.facebook.com/shoba.pardeshi` |
| `social.instagram` | `https://www.instagram.com/shobha_pardeshi/` |
| `embeds.instagram` | `https://www.instagram.com/shobha_pardeshi/embed` |
| `embeds.facebook` | Facebook Page Plugin URL (`plugins/page.php?href=...shoba.pardeshi...`) |
| `embeds.map` | `https://maps.google.com/maps?q=Talegaon+Dabhade+Nagar+Parishad,...&output=embed&z=16` |

All match requirements exactly.

### Requirement 3 — Contact page map iframe

`app/[locale]/contact/page.tsx` (line ~93): iframe has `width="100%"`, `height="400"`, `style={{border: 0}}`, `allowFullScreen`, `loading="lazy"`, `referrerPolicy="no-referrer-when-downgrade"`. Wrapped in `<div className="rounded-2xl overflow-hidden shadow-lg">`. Matches spec exactly.

### Requirement 4 — Gallery page

**Instagram section** (`app/[locale]/gallery/page.tsx`, line ~130): Profile card row contains a 56×56 circular `<Image src="/shobha-logo.jpg" />` avatar, `@shobha_pardeshi` handle, and a Follow button with `href="https://www.instagram.com/shobha_pardeshi/"` and `rel="noopener noreferrer"`. Iframe uses `height="480"`. Matches spec.

**Facebook section** (line ~177): Iframe `src` is the official Page Plugin URL (`facebook.com/plugins/page.php?href=...shoba.pardeshi...`). Wrapper has `max-w-lg mx-auto rounded-2xl overflow-hidden shadow-lg`. "Visit Facebook Page" button uses `saffron-gradient` class and links to `https://www.facebook.com/shoba.pardeshi` with `rel="noopener noreferrer"`. Matches spec.

The `EmbedFrame` component removal and `facebookEmbed` getSetting call removal are direct consequences of inlining the iframes per spec; no unintended behavior removed.

### Requirement 5 — next.config.ts remotePatterns

`next.config.ts` contains:
```ts
{ protocol: "https", hostname: "**.instagram.com" },
{ protocol: "https", hostname: "**.facebook.com" },
{ protocol: "https", hostname: "maps.google.com" },
{ protocol: "https", hostname: "**.cdninstagram.com" },
```
All three required hosts present. `**.cdninstagram.com` is an additive safe pattern.

### No added pages or refactoring

Diff touches only the five files in scope plus two new binary assets. No new routes, no structural refactors.

### Build evidence

Commit records: `npm run lint -> 0 errors, 0 warnings; npm run build -> exit 0, all routes present (/[locale], /[locale]/gallery, /[locale]/contact)`.

## Findings

None.

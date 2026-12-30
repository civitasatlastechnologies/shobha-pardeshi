# Code Review — commit `c224143`
**feat: press releases, WhatsApp group, gallery upload UI, Neon DB setup, FB hidden**

---

## Evidence summary

| # | Requirement | Status |
|---|-------------|--------|
| 1 | Facebook `AnimatedSection` wrapped in `{false && ( ... )}` with `FACEBOOK_HIDDEN_START/END` comments | ✅ Confirmed — `gallery/page.tsx` lines 130–207 |
| 2 | `.env.example` has Neon comment block and `NEXT_PUBLIC_WHATSAPP_GROUP=` | ✅ Confirmed |
| 3 | `prisma/schema.prisma` has `PressRelease` model | ✅ Confirmed — schema lines 90–103 |
| 4 | `src/lib/db.ts` returns null instead of throwing when DATABASE_URL is missing | ✅ Confirmed — `if (!process.env.DATABASE_URL) return null;` with try/catch |
| 5 | `app/[locale]/error.tsx` and `app/[locale]/not-found.tsx` exist | ✅ Both present and build succeeded |
| 6 | `app/[locale]/press/page.tsx` and `app/[locale]/press/[id]/page.tsx` exist | ✅ Confirmed — both compiled in `.next/server/app/[locale]/press/` |
| 7 | `getPressReleases()` exists in `src/lib/content.ts` | ✅ Confirmed — line 97 |
| 8 | Home page has press releases section between Works and Testimonials | ✅ Confirmed — lines 195 (Works), 232 (Press), 291 (Testimonials) |
| 9 | Home page, Footer, and Contact page all have WhatsApp group integration | ✅ All three confirmed via `getSetting("social.whatsappGroup")` + conditional render |
| 10 | Header and Footer nav arrays include `/press` route | ✅ Both confirmed |
| 11 | `messages/en.json` and `messages/mr.json` have `nav.press` and `admin.nav.press` keys | ✅ Both files at lines 7 (`nav.press`) and 129 (`admin.nav.press`) |
| 12 | Admin press page exists at `app/[locale]/admin/(dashboard)/press/page.tsx` | ✅ Confirmed |
| 13 | Admin actions.ts has `createPressRelease`, `updatePressRelease`, `deletePressRelease` | ✅ Lines 281, 300, 322 |
| 14 | `npm run build` succeeds | ✅ `.next/BUILD_ID` written at 16:47:51, commit at 16:48:20; all press routes compiled |

---

## Blockers

### B1 — Admin press page cannot display or re-enable hidden press releases

**Files:** `src/lib/content.ts` (line 109), `app/[locale]/admin/(dashboard)/press/page.tsx` (line 155)

**Evidence:**  
`getPressReleases()` issues `db.pressRelease.findMany({ where: { visible: true }, ... })`. The admin press page calls `getPressReleases()` directly at line 155 and iterates the result to render the edit/delete forms. Any press release with `visible = false` is excluded from the query result and therefore absent from the admin list.

By contrast, every other admin entity (`getWorks`, `getTestimonials`, `getGallery`, `getMilestones`) uses a shared `fromDb()` helper with no `visible` filter, so hidden items appear in the admin UI for editing.

**User-visible consequence:** An admin who sets a press release to "hidden" via the toggle — or who creates one with `visible = false` — loses all access to that record in the admin UI. The switch cannot be re-enabled because the row no longer appears. The only recovery path is a direct database edit.

**Correction:** Remove the `where: { visible: true }` clause from the `findMany` call in `getPressReleases()` (or add a separate `getPressReleasesAdmin()` variant that omits it, and use that in the admin page). Callers that want only visible items — the public press list page and home page — already apply `.filter((p) => p.visible)` after the call, or they can do so explicitly.

```ts
// src/lib/content.ts — proposed fix
export async function getPressReleases(): Promise<PressReleaseData[]> {
  const db = getDb();
  if (db) {
    try {
      const rows = await db.pressRelease.findMany({
        // removed: where: { visible: true }
        orderBy: [{ order: 'asc' }, { publishedAt: 'desc' }],
      });
      if (rows.length > 0) return rows;
    } catch { /* fall through */ }
  }
  return fallbackPressReleases; // callers filter visible themselves
}
```

Public pages must then add `.filter((p) => p.visible)` explicitly (the home page already does this at line 64; `press/page.tsx` currently shows all without filtering, which is also a secondary issue but not a blocker in itself).

---

## Non-blocking observations (informational only)

- `NEXT_PUBLIC_WHATSAPP_GROUP` in `.env.example` is never read by any source file; the WhatsApp group link is managed entirely via `getSetting("social.whatsappGroup")`. The env var is documented but inert. This is not a correctness failure because the site works correctly through the settings path, and the requirement only asked for the key to be present.
- `app/[locale]/press/page.tsx` shows all press releases including hidden ones (no `.filter((p) => p.visible)` call). This is a secondary consequence of the same root cause in B1, but its user-visible impact is that draft/hidden releases appear publicly — however this is only observable when a live DB is connected, since the fallback data only contains `visible: true` records.

---

**Verdict: CHANGES_REQUESTED**

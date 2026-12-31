import { setRequestLocale } from "next-intl/server";
import { getPressReleases } from "@/src/lib/content";
import { getDb } from "@/src/lib/db";
import { createPressRelease, deletePressRelease, updatePressRelease } from "../../actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import PressForm from "./PressForm";

export const dynamic = "force-dynamic";

export default async function AdminPressPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ error?: string; saved?: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const { error, saved } = await searchParams;

  const pressReleases = await getPressReleases();
  const dbAvailable = getDb() !== null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">📰 Press Releases</h1>
          <Badge variant="secondary">{pressReleases.length} items</Badge>
        </div>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Add dates, images, source links, and bilingual content. Use ✨ AI Generate for summaries.
        </p>
        {!dbAvailable && (
          <div className="mt-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2 text-xs text-amber-600 dark:text-amber-300">
            ⚠️ No database — changes won&apos;t save. Add DATABASE_URL to .env
          </div>
        )}
        {saved && (
          <div className="mt-2 rounded-xl border border-bjpgreen/30 bg-bjpgreen/10 px-4 py-2 text-xs text-bjpgreen">
            ✅ Saved successfully
          </div>
        )}
        {error && (
          <div className="mt-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2 text-xs text-red-500">
            ❌ Save failed — database error
          </div>
        )}
      </div>

      {/* Add new */}
      <Card className="border-saffron/30 bg-gradient-to-br from-saffron/5 to-transparent">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-saffron text-base">
            ➕ Add New Press Release
          </CardTitle>
        </CardHeader>
        <CardContent>
          <PressForm
            locale={locale}
            createAction={createPressRelease}
            accentColor="saffron"
            mode="create"
          />
        </CardContent>
      </Card>

      {/* Existing */}
      {pressReleases.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-sm font-semibold uppercase tracking-widest text-[var(--text-secondary)]">
            Existing ({pressReleases.length})
          </h2>
          {pressReleases.map((pr) => {
            const pubDate = pr.publishedAt instanceof Date ? pr.publishedAt : new Date(pr.publishedAt);
            const prExt = pr as typeof pr & { sourceUrl?: string | null };
            return (
              <Card key={pr.id} className="border-white/10">
                <CardHeader className="flex-row items-start justify-between gap-4 pb-2">
                  <div className="min-w-0 flex-1">
                    <CardTitle className="truncate text-sm font-semibold text-[var(--text-primary)]">
                      {pr.titleEn}
                    </CardTitle>
                    <p className="truncate text-xs text-[var(--text-secondary)]">{pr.titleMr}</p>
                  </div>
                  <div className="flex shrink-0 flex-wrap gap-1.5">
                    <Badge variant={pr.visible ? "success" : "warning"}>
                      {pr.visible ? "Live" : "Hidden"}
                    </Badge>
                    <Badge variant="secondary">
                      {pubDate.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
                    </Badge>
                    {prExt.sourceUrl && <Badge variant="secondary">🔗 Link</Badge>}
                    {pr.imageUrl && !pr.imageUrl.includes("PLACEHOLDER") && (
                      <Badge variant="secondary">📸 Image</Badge>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="pt-0 space-y-4">
                  <PressForm
                    locale={locale}
                    pr={{
                      id: pr.id,
                      titleEn: pr.titleEn,
                      titleMr: pr.titleMr,
                      summaryEn: pr.summaryEn,
                      summaryMr: pr.summaryMr,
                      contentEn: pr.contentEn,
                      contentMr: pr.contentMr,
                      imageUrl: pr.imageUrl,
                      sourceUrl: prExt.sourceUrl ?? null,
                      publishedAt: pubDate.toISOString().slice(0, 10),
                      order: pr.order,
                      visible: pr.visible,
                    }}
                    updateAction={updatePressRelease}
                    accentColor="green"
                    mode="edit"
                  />
                  <form action={deletePressRelease}>
                    <input type="hidden" name="locale" value={locale} />
                    <input type="hidden" name="id" value={pr.id} />
                    <Button type="submit" variant="destructive" size="sm">
                      🗑️ Delete
                    </Button>
                  </form>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

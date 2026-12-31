import { getTranslations, setRequestLocale } from "next-intl/server";
import { getPressReleases } from "@/src/lib/content";
import { getDb } from "@/src/lib/db";
import { createPressRelease, deletePressRelease, updatePressRelease } from "../../actions";
import ImageUpload from "@/components/admin/ImageUpload";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{ error?: string; saved?: string }>;

type PR = {
  id: string;
  titleEn: string;
  titleMr: string;
  summaryEn: string;
  summaryMr: string;
  contentEn: string;
  contentMr: string;
  imageUrl: string | null;
  sourceUrl?: string | null;
  publishedAt: Date;
  order: number;
  visible: boolean;
};

function PressReleaseFields({ locale, pr }: { locale: string; pr?: PR }) {
  const publishedValue = pr?.publishedAt
    ? (pr.publishedAt instanceof Date ? pr.publishedAt : new Date(pr.publishedAt))
        .toISOString()
        .slice(0, 10)
    : new Date().toISOString().slice(0, 10);

  return (
    <div className="space-y-4">
      <input type="hidden" name="locale" value={locale} />
      {pr ? <input type="hidden" name="id" value={pr.id} /> : null}

      {/* Titles */}
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor={`title-en-${pr?.id ?? "new"}`}>Title (English) <span className="text-red-400">*</span></Label>
          <Input
            id={`title-en-${pr?.id ?? "new"}`}
            name="titleEn"
            defaultValue={pr?.titleEn}
            placeholder="Press release title in English"
            required
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor={`title-mr-${pr?.id ?? "new"}`}>शीर्षक (मराठी) <span className="text-red-400">*</span></Label>
          <Input
            id={`title-mr-${pr?.id ?? "new"}`}
            name="titleMr"
            defaultValue={pr?.titleMr}
            placeholder="मराठीत शीर्षक"
            required
          />
        </div>
      </div>

      {/* Summaries */}
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor={`summary-en-${pr?.id ?? "new"}`}>Summary (English)</Label>
          <Textarea
            id={`summary-en-${pr?.id ?? "new"}`}
            name="summaryEn"
            defaultValue={pr?.summaryEn}
            placeholder="Short summary shown on press listing page"
            rows={2}
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor={`summary-mr-${pr?.id ?? "new"}`}>सारांश (मराठी)</Label>
          <Textarea
            id={`summary-mr-${pr?.id ?? "new"}`}
            name="summaryMr"
            defaultValue={pr?.summaryMr}
            placeholder="प्रेस यादी पृष्ठावर दर्शविला जाणारा छोटा सारांश"
            rows={2}
          />
        </div>
      </div>

      {/* Content */}
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor={`content-en-${pr?.id ?? "new"}`}>Full Content (English)</Label>
          <Textarea
            id={`content-en-${pr?.id ?? "new"}`}
            name="contentEn"
            defaultValue={pr?.contentEn}
            placeholder="Full press release content in English"
            rows={6}
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor={`content-mr-${pr?.id ?? "new"}`}>संपूर्ण मजकूर (मराठी)</Label>
          <Textarea
            id={`content-mr-${pr?.id ?? "new"}`}
            name="contentMr"
            defaultValue={pr?.contentMr}
            placeholder="मराठीत संपूर्ण प्रेस प्रकाशन मजकूर"
            rows={6}
          />
        </div>
      </div>

      {/* Image upload */}
      <div className="rounded-xl border border-white/10 bg-white/5 p-4">
        <p className="mb-3 text-sm font-medium text-white/80">📸 Press Release Image (optional)</p>
        <ImageUpload
          name="imageUrl"
          label="Upload image for this press release"
          defaultValue={pr?.imageUrl ?? ""}
        />
      </div>

      {/* Source URL */}
      <div className="space-y-1">
        <Label htmlFor={`source-url-${pr?.id ?? "new"}`}>
          🔗 Source / External Link (optional)
        </Label>
        <Input
          id={`source-url-${pr?.id ?? "new"}`}
          name="sourceUrl"
          type="url"
          defaultValue={pr?.sourceUrl ?? ""}
          placeholder="https://example.com/news/article (link to original news source)"
          className="font-mono text-xs"
        />
        <p className="text-xs text-white/40">If provided, a &quot;View Source&quot; button appears on the press release page.</p>
      </div>

      {/* Meta: Date, Order, Visible */}
      <div className="flex flex-wrap items-end gap-4 rounded-xl border border-white/10 bg-white/5 p-4">
        <div className="space-y-1">
          <Label htmlFor={`published-${pr?.id ?? "new"}`}>📅 Published Date</Label>
          <Input
            id={`published-${pr?.id ?? "new"}`}
            name="publishedAt"
            type="date"
            defaultValue={publishedValue}
            className="w-44"
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor={`order-${pr?.id ?? "new"}`}>Sort Order</Label>
          <Input
            id={`order-${pr?.id ?? "new"}`}
            name="order"
            type="number"
            defaultValue={pr?.order ?? 0}
            className="w-24"
          />
        </div>
        <div className="flex items-center gap-2 pb-1">
          <Switch
            name="visible"
            defaultChecked={pr ? pr.visible : true}
            id={`visible-${pr?.id ?? "new"}`}
          />
          <Label htmlFor={`visible-${pr?.id ?? "new"}`}>Visible on site</Label>
        </div>
      </div>
    </div>
  );
}

export default async function AdminPressPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: SearchParams;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const { error, saved } = await searchParams;
  const t = await getTranslations("admin");

  const pressReleases = await getPressReleases();
  const dbAvailable = getDb() !== null;

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="space-y-1">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold text-white">📰 Press Releases</h1>
          <Badge variant="secondary">{pressReleases.length} items</Badge>
        </div>
        <p className="text-sm text-white/60">
          Manage press releases shown on the site. Each can have a title, summary, full content, an image, a date, and an optional external source link.
        </p>
        {!dbAvailable && (
          <div className="rounded-lg bg-amber-500/10 border border-amber-500/30 px-4 py-2 text-xs text-amber-300">
            ⚠️ {t("dbUnavailable")} — changes won&apos;t be saved until DATABASE_URL is configured.
          </div>
        )}
        {saved && (
          <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/30 px-4 py-2 text-xs text-emerald-300">
            ✅ {t("saved")}
          </div>
        )}
        {error && (
          <div className="rounded-lg bg-red-500/10 border border-red-500/30 px-4 py-2 text-xs text-red-300">
            ❌ {t("errorDb")}
          </div>
        )}
      </div>

      {/* Add new press release */}
      <Card className="border-saffron/30 bg-saffron/5">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-saffron">
            <span>➕</span> Add New Press Release
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form action={createPressRelease} className="space-y-4">
            <PressReleaseFields locale={locale} />
            <Button type="submit" className="saffron-gradient text-white font-semibold px-8">
              Create Press Release
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Existing press releases */}
      {pressReleases.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-white/80">Existing Press Releases</h2>
          {pressReleases.map((pr) => {
            const pubDate = pr.publishedAt instanceof Date
              ? pr.publishedAt
              : new Date(pr.publishedAt);
            return (
              <Card key={pr.id} className="border-white/10">
                <CardHeader className="flex-row items-start justify-between gap-4 pb-2">
                  <div className="min-w-0 flex-1">
                    <CardTitle className="truncate text-base text-white">{pr.titleEn}</CardTitle>
                    <p className="mt-0.5 truncate text-xs text-white/50">{pr.titleMr}</p>
                  </div>
                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <Badge variant={pr.visible ? "success" : "warning"}>
                      {pr.visible ? "Visible" : "Hidden"}
                    </Badge>
                    <Badge variant="secondary">
                      {pubDate.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
                    </Badge>
                    <Badge variant="secondary">#{pr.order}</Badge>
                    {(pr as PR).sourceUrl && (
                      <Badge variant="secondary">🔗 Has link</Badge>
                    )}
                    {pr.imageUrl && !pr.imageUrl.includes("PLACEHOLDER") && (
                      <Badge variant="secondary">📸 Has image</Badge>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="space-y-4 pt-0">
                  <form action={updatePressRelease} className="space-y-4">
                    <PressReleaseFields locale={locale} pr={pr as PR} />
                    <Button type="submit" variant="outline" className="border-saffron/50 text-saffron hover:bg-saffron hover:text-white">
                      💾 Save Changes
                    </Button>
                  </form>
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

import { getTranslations, setRequestLocale } from "next-intl/server";
import { getGallery } from "@/src/lib/content";
import { getDb } from "@/src/lib/db";
import {
  createGalleryItem,
  deleteGalleryItem,
  updateGalleryItem,
  updateGalleryFeatured,
} from "../../actions";
import ImageUpload from "@/components/admin/ImageUpload";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{ error?: string; saved?: string }>;

const GALLERY_TYPES = ["PHOTO", "VIDEO"] as const;

type GalleryFieldsProps = {
  locale: string;
  labels: Record<string, string>;
  item?: {
    id: string;
    type: string;
    url: string;
    captionEn: string | null;
    captionMr: string | null;
    order: number;
    visible: boolean;
    featured?: boolean;
  };
};

function GalleryFields({ locale, labels, item }: GalleryFieldsProps) {
  const t = (key: string) => labels[key];
  const suffix = item?.id ?? "new";
  return (
    <div className="space-y-3">
      <input type="hidden" name="locale" value={locale} />
      {item ? <input type="hidden" name="id" value={item.id} /> : null}
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor={`type-${suffix}`}>{t("type")}</Label>
          <Select id={`type-${suffix}`} name="type" defaultValue={item?.type ?? "PHOTO"}>
            {GALLERY_TYPES.map((type) => (
              <option key={type} value={type}>
                {t(type === "PHOTO" ? "photo" : "video")}
              </option>
            ))}
          </Select>
        </div>
        <div className="space-y-1">
          <Label htmlFor={`order-${suffix}`}>{t("order")}</Label>
          <Input
            id={`order-${suffix}`}
            name="order"
            type="number"
            defaultValue={item?.order ?? 0}
            className="w-24"
          />
        </div>
      </div>
      <ImageUpload name="url" label={t("url")} defaultValue={item?.url ?? ""} />
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor={`caption-en-${suffix}`}>{t("captionEn")}</Label>
          <Input
            id={`caption-en-${suffix}`}
            name="captionEn"
            defaultValue={item?.captionEn ?? ""}
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor={`caption-mr-${suffix}`}>{t("captionMr")}</Label>
          <Input
            id={`caption-mr-${suffix}`}
            name="captionMr"
            defaultValue={item?.captionMr ?? ""}
          />
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Switch
          name="visible"
          defaultChecked={item ? item.visible : true}
          id={`visible-${suffix}`}
        />
        <Label htmlFor={`visible-${suffix}`}>{t("visible")}</Label>
      </div>
    </div>
  );
}

export default async function AdminGalleryPage({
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

  const items = await getGallery();
  const dbAvailable = getDb() !== null;

  const labels: Record<string, string> = {
    type: t("type"),
    url: t("url"),
    captionEn: t("captionEn"),
    captionMr: t("captionMr"),
    order: t("order"),
    visible: t("visible"),
    photo: t("photo"),
    video: t("video"),
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-white">{t("galleryTitle")}</h1>
        <p className="text-sm text-white/60">{t("gallerySubtitle")}</p>
        {!dbAvailable ? <p className="text-xs text-amber-300">{t("dbUnavailable")}</p> : null}
        {saved ? <p className="text-xs text-emerald-300">{t("saved")}</p> : null}
        {error ? <p className="text-xs text-red-300">{t("errorDb")}</p> : null}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t("newItem")}</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={createGalleryItem} className="space-y-4">
            <GalleryFields locale={locale} labels={labels} />
            <Button type="submit">{t("create")}</Button>
          </form>
        </CardContent>
      </Card>

      {items.map((item) => (
        <Card key={item.id}>
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle className="max-w-full truncate">{item.url}</CardTitle>
            <div className="flex items-center gap-2">
              <Badge variant="secondary">
                {item.type === "PHOTO" ? t("photo") : t("video")}
              </Badge>
              <Badge variant={item.visible ? "success" : "warning"}>
                {item.visible ? t("visible") : t("hidden")}
              </Badge>
              <Badge variant={item.featured ? "success" : "secondary"}>
                {item.featured ? "⭐ Featured" : "Not Featured"}
              </Badge>
              <Badge variant="secondary">#{item.order}</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Featured toggle */}
            <form action={updateGalleryFeatured} className="flex items-center gap-3 p-3 rounded-lg border border-gold/20 bg-gold/5">
              <input type="hidden" name="locale" value={locale} />
              <input type="hidden" name="id" value={item.id} />
              <Switch
                name="featured"
                defaultChecked={item.featured ?? false}
                id={`featured-${item.id}`}
              />
              <Label htmlFor={`featured-${item.id}`} className="text-sm font-medium text-amber-300">
                ⭐ Show on Home Carousel (Featured)
              </Label>
              <Button type="submit" size="sm" variant="secondary">Save</Button>
            </form>

            <form action={updateGalleryItem} className="space-y-4">
              <GalleryFields locale={locale} labels={labels} item={item} />
              <Button type="submit">{t("update")}</Button>
            </form>
            <form action={deleteGalleryItem}>
              <input type="hidden" name="locale" value={locale} />
              <input type="hidden" name="id" value={item.id} />
              <Button type="submit" variant="destructive" size="sm">
                {t("delete")}
              </Button>
            </form>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

import { getTranslations, setRequestLocale } from "next-intl/server";
import { getTestimonials } from "@/src/lib/content";
import { getDb } from "@/src/lib/db";
import {
  createTestimonial,
  deleteTestimonial,
  updateTestimonial,
} from "../../actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{ error?: string; saved?: string }>;

type TestimonialFieldsProps = {
  locale: string;
  labels: Record<string, string>;
  testimonial?: {
    id: string;
    nameEn: string;
    nameMr: string;
    quoteEn: string;
    quoteMr: string;
    order: number;
    visible: boolean;
    mediaUrl?: string | null;
    mediaType?: string | null;
  };
};

function TestimonialFields({ locale, labels, testimonial }: TestimonialFieldsProps) {
  const t = (key: string) => labels[key];
  const suffix = testimonial?.id ?? "new";
  return (
    <div className="space-y-3">
      <input type="hidden" name="locale" value={locale} />
      {testimonial ? <input type="hidden" name="id" value={testimonial.id} /> : null}
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor={`name-en-${suffix}`}>{t("nameEn")}</Label>
          <Input
            id={`name-en-${suffix}`}
            name="nameEn"
            defaultValue={testimonial?.nameEn}
            required
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor={`name-mr-${suffix}`}>{t("nameMr")}</Label>
          <Input
            id={`name-mr-${suffix}`}
            name="nameMr"
            defaultValue={testimonial?.nameMr}
            required
          />
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor={`quote-en-${suffix}`}>{t("quoteEn")}</Label>
          <Textarea
            id={`quote-en-${suffix}`}
            name="quoteEn"
            defaultValue={testimonial?.quoteEn}
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor={`quote-mr-${suffix}`}>{t("quoteMr")}</Label>
          <Textarea
            id={`quote-mr-${suffix}`}
            name="quoteMr"
            defaultValue={testimonial?.quoteMr}
          />
        </div>
      </div>
      <div className="flex flex-wrap items-end gap-4">
        <div className="space-y-1">
          <Label htmlFor={`order-${suffix}`}>{t("order")}</Label>
          <Input
            id={`order-${suffix}`}
            name="order"
            type="number"
            defaultValue={testimonial?.order ?? 0}
            className="w-24"
          />
        </div>
        <div className="flex items-center gap-2">
          <Switch
            name="visible"
            defaultChecked={testimonial ? testimonial.visible : true}
            id={`visible-${suffix}`}
          />
          <Label htmlFor={`visible-${suffix}`}>{t("visible")}</Label>
        </div>
      </div>
      <div className="space-y-1">
        <Label htmlFor={`mediaUrl-${suffix}`}>Media URL (photo or video)</Label>
        <Input
          id={`mediaUrl-${suffix}`}
          name="mediaUrl"
          defaultValue={testimonial?.mediaUrl ?? ''}
        />
      </div>
      <div className="space-y-1">
        <Label htmlFor={`mediaType-${suffix}`}>Media Type</Label>
        <select
          id={`mediaType-${suffix}`}
          name="mediaType"
          defaultValue={testimonial?.mediaType ?? ''}
          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
        >
          <option value="">None</option>
          <option value="Photo">Photo</option>
          <option value="Video">Video</option>
        </select>
      </div>
    </div>
  );
}

export default async function AdminTestimonialsPage({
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

  const testimonials = await getTestimonials();
  const dbAvailable = getDb() !== null;

  const labels: Record<string, string> = {
    nameEn: t("nameEn"),
    nameMr: t("nameMr"),
    quoteEn: t("quoteEn"),
    quoteMr: t("quoteMr"),
    order: t("order"),
    visible: t("visible"),
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-white">{t("testimonialsTitle")}</h1>
        <p className="text-sm text-white/60">{t("testimonialsSubtitle")}</p>
        {!dbAvailable ? <p className="text-xs text-amber-300">{t("dbUnavailable")}</p> : null}
        {saved ? <p className="text-xs text-emerald-300">{t("saved")}</p> : null}
        {error ? <p className="text-xs text-red-300">{t("errorDb")}</p> : null}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t("newItem")}</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={createTestimonial} className="space-y-4">
            <TestimonialFields locale={locale} labels={labels} />
            <Button type="submit">{t("create")}</Button>
          </form>
        </CardContent>
      </Card>

      {testimonials.map((testimonial) => (
        <Card key={testimonial.id}>
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle>{testimonial.nameEn}</CardTitle>
            <div className="flex items-center gap-2">
              <Badge variant={testimonial.visible ? "success" : "warning"}>
                {testimonial.visible ? t("visible") : t("hidden")}
              </Badge>
              <Badge variant="secondary">#{testimonial.order}</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <form action={updateTestimonial} className="space-y-4">
              <TestimonialFields
                locale={locale}
                labels={labels}
                testimonial={testimonial}
              />              <Button type="submit">{t("update")}</Button>
            </form>
            <form action={deleteTestimonial}>
              <input type="hidden" name="locale" value={locale} />
              <input type="hidden" name="id" value={testimonial.id} />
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

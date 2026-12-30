import { getTranslations, setRequestLocale } from "next-intl/server";
import { getMilestones } from "@/src/lib/content";
import { getDb } from "@/src/lib/db";
import { createMilestone, deleteMilestone, updateMilestone } from "../../actions";
import ImageUpload from "@/components/admin/ImageUpload";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{ error?: string; saved?: string }>;

const MILESTONE_TYPES = ["LOSS", "WORK", "WIN", "ROLE"] as const;

type MilestoneFieldsProps = {
  locale: string;
  labels: Record<string, string>;
  typeLabels: Record<string, string>;
  milestone?: {
    id: string;
    year: string;
    titleEn: string;
    titleMr: string;
    descriptionEn: string;
    descriptionMr: string;
    imageUrl: string | null;
    order: number;
    type: string;
  };
};

function MilestoneFields({ locale, labels, typeLabels, milestone }: MilestoneFieldsProps) {
  const t = (key: string) => labels[key];
  const suffix = milestone?.id ?? "new";
  return (
    <div className="space-y-3">
      <input type="hidden" name="locale" value={locale} />
      {milestone ? <input type="hidden" name="id" value={milestone.id} /> : null}
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor={`year-${suffix}`}>{t("year")}</Label>
          <Input
            id={`year-${suffix}`}
            name="year"
            defaultValue={milestone?.year}
            placeholder="2025"
            required
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor={`type-${suffix}`}>{t("type")}</Label>
          <Select
            id={`type-${suffix}`}
            name="type"
            defaultValue={milestone?.type ?? "WORK"}
          >
            {MILESTONE_TYPES.map((type) => (
              <option key={type} value={type}>
                {typeLabels[type] ?? type}
              </option>
            ))}
          </Select>
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor={`title-en-${suffix}`}>{t("titleEn")}</Label>
          <Input
            id={`title-en-${suffix}`}
            name="titleEn"
            defaultValue={milestone?.titleEn}
            required
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor={`title-mr-${suffix}`}>{t("titleMr")}</Label>
          <Input
            id={`title-mr-${suffix}`}
            name="titleMr"
            defaultValue={milestone?.titleMr}
            required
          />
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor={`description-en-${suffix}`}>{t("descriptionEn")}</Label>
          <Textarea
            id={`description-en-${suffix}`}
            name="descriptionEn"
            defaultValue={milestone?.descriptionEn}
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor={`description-mr-${suffix}`}>{t("descriptionMr")}</Label>
          <Textarea
            id={`description-mr-${suffix}`}
            name="descriptionMr"
            defaultValue={milestone?.descriptionMr}
          />
        </div>
      </div>
      <ImageUpload
        name="imageUrl"
        label={t("imageUrl")}
        defaultValue={milestone?.imageUrl ?? ""}
      />
      <div className="flex flex-wrap items-end gap-4">
        <div className="space-y-1">
          <Label htmlFor={`order-${suffix}`}>{t("order")}</Label>
          <Input
            id={`order-${suffix}`}
            name="order"
            type="number"
            defaultValue={milestone?.order ?? 0}
            className="w-24"
          />
        </div>
        <div className="flex items-center gap-2">
          <Switch name="visible" defaultChecked id={`visible-${suffix}`} />
          <Label htmlFor={`visible-${suffix}`}>{t("visible")}</Label>
        </div>
      </div>
    </div>
  );
}

export default async function AdminJourneyPage({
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
  const tTypes = await getTranslations("journeySections");

  const milestones = await getMilestones();
  const dbAvailable = getDb() !== null;

  const labels: Record<string, string> = {
    year: t("year"),
    type: t("type"),
    titleEn: t("titleEn"),
    titleMr: t("titleMr"),
    descriptionEn: t("descriptionEn"),
    descriptionMr: t("descriptionMr"),
    imageUrl: t("imageUrl"),
    order: t("order"),
    visible: t("visible"),
  };

  const typeLabels: Record<string, string> = Object.fromEntries(
    MILESTONE_TYPES.map((type) => [type, tTypes(`milestoneTypes.${type}`)]),
  );

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-white">{t("journeyTitle")}</h1>
        <p className="text-sm text-white/60">{t("journeySubtitle")}</p>
        {!dbAvailable ? <p className="text-xs text-amber-300">{t("dbUnavailable")}</p> : null}
        {saved ? <p className="text-xs text-emerald-300">{t("saved")}</p> : null}
        {error ? <p className="text-xs text-red-300">{t("errorDb")}</p> : null}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t("newItem")}</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={createMilestone} className="space-y-4">
            <MilestoneFields
              locale={locale}
              labels={labels}
              typeLabels={typeLabels}
            />
            <Button type="submit">{t("create")}</Button>
          </form>
        </CardContent>
      </Card>

      {milestones.map((milestone) => (
        <Card key={milestone.id}>
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle>
              {milestone.year} — {milestone.titleEn}
            </CardTitle>
            <div className="flex items-center gap-2">
              <Badge variant="secondary">{typeLabels[milestone.type] ?? milestone.type}</Badge>
              <Badge variant="secondary">#{milestone.order}</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <form action={updateMilestone} className="space-y-4">
              <MilestoneFields
                locale={locale}
                labels={labels}
                typeLabels={typeLabels}
                milestone={milestone}
              />
              <Button type="submit">{t("update")}</Button>
            </form>
            <form action={deleteMilestone}>
              <input type="hidden" name="locale" value={locale} />
              <input type="hidden" name="id" value={milestone.id} />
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

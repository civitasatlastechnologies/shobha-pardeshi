import { getTranslations, setRequestLocale } from "next-intl/server";
import { getSettings, type SiteSettingData } from "@/src/lib/content";
import { getDb } from "@/src/lib/db";
import { deleteSetting, saveSetting } from "../../actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{ error?: string; saved?: string }>;

// Settings sections rendered in a fixed order so the sidebar anchor
// (#contact-social) always lands on the contact/social/embed block.
const SECTION_DEFS = [
  { id: "site-settings", labelKey: "site", prefixes: ["site."] },
  { id: "hero", labelKey: "hero", prefixes: ["hero."] },
  { id: "stats", labelKey: "stats", prefixes: ["stats."] },
  { id: "contact-social", labelKey: "contactSocial", prefixes: ["contact.", "social.", "embeds."] },
  { id: "roles", labelKey: "roles", keys: ["currentRoles"] },
  { id: "other-settings", labelKey: "other", prefixes: [] },
] as const;

function settingSection(setting: SiteSettingData): number {
  for (const [index, section] of SECTION_DEFS.entries()) {
    if ("keys" in section && (section.keys as readonly string[]).includes(setting.key)) return index;
    if ("prefixes" in section && section.prefixes.some((prefix) => setting.key.startsWith(prefix))) {
      return index;
    }
  }
  return SECTION_DEFS.length - 1;
}

export default async function AdminSettingsPage({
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

  const settings = await getSettings();
  const dbAvailable = getDb() !== null;

  const sections = SECTION_DEFS.map((section) => ({
    section,
    rows: settings.filter((setting) => settingSection(setting) === SECTION_DEFS.indexOf(section)),
  }));

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-white">{t("settingsTitle")}</h1>
        <p className="text-sm text-white/60">{t("settingsSubtitle")}</p>
        {!dbAvailable ? <p className="text-xs text-amber-300">{t("dbUnavailable")}</p> : null}
        {saved ? <p className="text-xs text-emerald-300">{t("saved")}</p> : null}
        {error ? <p className="text-xs text-red-300">{t("errorDb")}</p> : null}
      </div>

      {sections.map(({ section, rows }) =>
        rows.length === 0 ? null : (
          <Card key={section.id} id={section.id}>
            <CardHeader>
              <CardTitle>{t(`settingsSections.${section.labelKey}`)}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {rows.map((setting) => {
                const long =
                  setting.valueEn.length > 80 || setting.valueMr.length > 80;
                return (
                  <form
                    key={setting.key}
                    action={saveSetting}
                    className="space-y-3 border-b border-white/10 pb-4 last:border-b-0 last:pb-0"
                  >
                    <input type="hidden" name="locale" value={locale} />
                    <input type="hidden" name="key" value={setting.key} />
                    <p className="text-xs font-mono text-saffron">{setting.key}</p>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="space-y-1">
                        <Label htmlFor={`en-${setting.key}`}>{t("valueEn")}</Label>
                        {long ? (
                          <Textarea
                            id={`en-${setting.key}`}
                            name="valueEn"
                            defaultValue={setting.valueEn}
                          />
                        ) : (
                          <Input
                            id={`en-${setting.key}`}
                            name="valueEn"
                            defaultValue={setting.valueEn}
                          />
                        )}
                      </div>
                      <div className="space-y-1">
                        <Label htmlFor={`mr-${setting.key}`}>{t("valueMr")}</Label>
                        {long ? (
                          <Textarea
                            id={`mr-${setting.key}`}
                            name="valueMr"
                            defaultValue={setting.valueMr}
                          />
                        ) : (
                          <Input
                            id={`mr-${setting.key}`}
                            name="valueMr"
                            defaultValue={setting.valueMr}
                          />
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Button type="submit" size="sm">
                        {t("save")}
                      </Button>
                    </div>
                  </form>
                );
              })}
            </CardContent>
          </Card>
        ),
      )}

      <Card>
        <CardHeader>
          <CardTitle>{t("settingsSections.new")}</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={saveSetting} className="space-y-3">
            <input type="hidden" name="locale" value={locale} />
            <div className="space-y-1">
              <Label htmlFor="new-setting-key">{t("newSettingKey")}</Label>
              <Input id="new-setting-key" name="key" placeholder="contact.phone" required />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <Label htmlFor="new-setting-en">{t("valueEn")}</Label>
                <Input id="new-setting-en" name="valueEn" required />
              </div>
              <div className="space-y-1">
                <Label htmlFor="new-setting-mr">{t("valueMr")}</Label>
                <Input id="new-setting-mr" name="valueMr" required />
              </div>
            </div>
            <Button type="submit">{t("create")}</Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t("delete")}</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={deleteSetting} className="flex flex-wrap items-end gap-3">
            <input type="hidden" name="locale" value={locale} />
            <div className="space-y-1">
              <Label htmlFor="delete-setting-key">{t("newSettingKey")}</Label>
              <Input id="delete-setting-key" name="key" placeholder="contact.phone" required />
            </div>
            <Button type="submit" variant="destructive">
              {t("delete")}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

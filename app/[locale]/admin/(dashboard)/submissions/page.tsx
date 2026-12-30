import { getTranslations, setRequestLocale } from "next-intl/server";
import { getDb } from "@/src/lib/db";
import { deleteSubmission, toggleSubmissionRead } from "../../actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{ error?: string; saved?: string }>;

interface SubmissionRow {
  id: string;
  name: string;
  phone: string;
  message: string;
  createdAt: Date;
  read: boolean;
}

export default async function AdminSubmissionsPage({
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

  const db = getDb();
  let submissions: SubmissionRow[] = [];
  let dbAvailable = db !== null;
  if (db) {
    try {
      submissions = await db.contactSubmission.findMany({
        orderBy: { createdAt: "desc" },
      });
    } catch {
      dbAvailable = false;
    }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-white">{t("submissionsTitle")}</h1>
        <p className="text-sm text-white/60">{t("submissionsSubtitle")}</p>
        {!dbAvailable ? <p className="text-xs text-amber-300">{t("dbUnavailable")}</p> : null}
        {saved ? <p className="text-xs text-emerald-300">{t("saved")}</p> : null}
        {error ? <p className="text-xs text-red-300">{t("errorDb")}</p> : null}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t("submissionsTitle")}</CardTitle>
        </CardHeader>
        <CardContent>
          {submissions.length === 0 ? (
            <p className="text-sm text-white/60">{t("none")}</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("name")}</TableHead>
                  <TableHead>{t("phone")}</TableHead>
                  <TableHead>{t("message")}</TableHead>
                  <TableHead>{t("received")}</TableHead>
                  <TableHead>{t("status")}</TableHead>
                  <TableHead className="text-right">{t("update")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {submissions.map((submission) => (
                  <TableRow key={submission.id}>
                    <TableCell className="font-medium text-white">{submission.name}</TableCell>
                    <TableCell>{submission.phone}</TableCell>
                    <TableCell className="max-w-xs whitespace-normal">
                      {submission.message}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      {submission.createdAt.toISOString().slice(0, 16).replace("T", " ")}
                    </TableCell>
                    <TableCell>
                      <Badge variant={submission.read ? "success" : "warning"}>
                        {submission.read ? t("read") : t("unread")}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <form action={toggleSubmissionRead}>
                          <input type="hidden" name="locale" value={locale} />
                          <input type="hidden" name="id" value={submission.id} />
                          <input
                            type="hidden"
                            name="read"
                            value={submission.read ? "false" : "true"}
                          />
                          <Button type="submit" variant="secondary" size="sm">
                            {submission.read ? t("markUnread") : t("markRead")}
                          </Button>
                        </form>
                        <form action={deleteSubmission}>
                          <input type="hidden" name="locale" value={locale} />
                          <input type="hidden" name="id" value={submission.id} />
                          <Button type="submit" variant="destructive" size="sm">
                            {t("delete")}
                          </Button>
                        </form>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

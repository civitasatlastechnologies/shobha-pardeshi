import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { auth } from "@/src/auth";
import { Link } from "@/i18n/navigation";
import LogoutButton from "@/components/admin/LogoutButton";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

// Route-group layout: guards every /admin page (except /admin/login, which
// lives outside this group) with auth() on top of the middleware redirect.
export default async function AdminDashboardLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  // Opt the whole admin subtree out of static prerendering so the auth() guard
  // and per-user dashboard always run at request time.
  await connection();

  const session = await auth();
  if (!session?.user) {
    redirect(`/${locale}/admin/login`);
  }

  const t = await getTranslations("admin");
  const labels = {
    dashboard: t("nav.dashboard"),
    settings: t("nav.settings"),
    works: t("nav.works"),
    testimonials: t("nav.testimonials"),
    journey: t("nav.journey"),
    gallery: t("nav.gallery"),
    contactSocial: t("nav.contactSocial"),
    submissions: t("nav.submissions"),
    press: t("nav.press"),
  };

  const nav = [
    { href: "/admin", label: labels.dashboard },
    { href: "/admin/settings", label: labels.settings },
    { href: "/admin/works", label: labels.works },
    { href: "/admin/testimonials", label: labels.testimonials },
    { href: "/admin/journey", label: labels.journey },
    { href: "/admin/gallery", label: labels.gallery },
    { href: "/admin/press", label: labels.press },
    { href: "/admin/settings#contact-social", label: labels.contactSocial },
    { href: "/admin/submissions", label: labels.submissions },
  ];

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 lg:flex-row">
      <aside className="glass-card h-fit w-full shrink-0 rounded-2xl lg:sticky lg:top-20 lg:w-60">
        <p className="text-sm font-semibold uppercase tracking-widest text-saffron">
          {t("dashboardTitle")}
        </p>
        <nav className="mt-4 flex flex-col gap-1">
          {nav.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className="rounded-lg px-3 py-2 text-sm text-white/80 transition-colors hover:bg-white/10 hover:text-white"
            >
              {label}
            </Link>
          ))}
        </nav>
        <div className="mt-4 border-t border-white/10 pt-4">
          <p className="text-xs text-white/50">{t("signedInAs")}</p>
          <p className="mt-1 truncate text-sm text-white/80">
            {session.user.email}
          </p>
          <Badge className="mt-2">{session.user.role ?? "ADMIN"}</Badge>
          <LogoutButton label={t("logout")} />
        </div>
      </aside>

      <section className="min-w-0 flex-1 space-y-6">{children}</section>
    </div>
  );
}

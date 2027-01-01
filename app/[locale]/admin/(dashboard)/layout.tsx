import { redirect } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { getAdminSession } from "@/src/lib/custom-auth";
import { Link } from "@/i18n/navigation";
import LogoutButton from "@/components/admin/LogoutButton";
import AiAssistant from "@/components/admin/AiAssistant";

export const dynamic = "force-dynamic";

const NAV = [
  { href: "/admin",              label: "🏠 Dashboard" },
  { href: "/admin/ai",           label: "🤖 Civi AI" },
  { href: "/admin/press",        label: "📰 Press Releases" },
  { href: "/admin/works",        label: "🏗️ Key Works" },
  { href: "/admin/gallery",      label: "🖼️ Works Gallery" },
  { href: "/admin/journey",      label: "🛤️ Journey" },
  { href: "/admin/testimonials", label: "💬 Testimonials" },
  { href: "/admin/submissions",  label: "📩 Messages" },
  { href: "/admin/settings",     label: "⚙️ Settings" },
];

export default async function AdminDashboardLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const session = await getAdminSession();
  if (!session) redirect(`/${locale}/admin/login`);

  const roleColor = session.role === "SUPER"
    ? "bg-bjpgreen/20 text-bjpgreen ring-1 ring-bjpgreen/40"
    : "bg-saffron/20 text-saffron ring-1 ring-saffron/40";

  return (
    <div className="admin-bg min-h-screen">
      {/* Top 70/30 BJP bar */}
      <div className="flex h-1.5 w-full">
        <span className="h-full bg-saffron" style={{ width: "70%" }} />
        <span className="h-full bg-bjpgreen" style={{ width: "30%" }} />
      </div>

      <div className="mx-auto flex w-full max-w-7xl gap-6 px-4 py-6 lg:flex-row lg:items-start flex-col">

        {/* ── Sidebar ── */}
        <aside className="w-full shrink-0 lg:sticky lg:top-6 lg:w-60">
          <div className="admin-card rounded-2xl p-4 space-y-4">

            {/* Brand */}
            <div className="rounded-xl bg-gradient-to-r from-saffron/15 to-bjpgreen/10 px-4 py-3 border border-saffron/20">
              <p className="text-xs font-black uppercase tracking-widest text-saffron">⚡ Admin Panel</p>
              <p className="mt-0.5 text-[11px] font-medium text-slate-600 dark:text-slate-400">
                Shobha Pardeshi · Ward 13
              </p>
            </div>

            {/* Nav */}
            <nav className="space-y-0.5">
              {NAV.map(({ href, label }) => (
                <Link
                  key={href}
                  href={href}
                  className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-300 transition-all hover:bg-saffron/10 hover:text-saffron hover:translate-x-0.5"
                >
                  {label}
                </Link>
              ))}
            </nav>

            {/* User card */}
            <div className="border-t border-slate-200 dark:border-white/10 pt-4 space-y-3">
              <div className="rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 px-3 py-3">
                <p className="text-[10px] uppercase tracking-widest text-slate-400 dark:text-slate-500">
                  Signed in as
                </p>
                <p className="mt-1 text-sm font-bold text-slate-800 dark:text-slate-200 capitalize">
                  {session.username}
                </p>
                <span className={`mt-1.5 inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${roleColor}`}>
                  {session.role}
                </span>
              </div>
              <LogoutButton label="🚪 Sign Out" />
            </div>
          </div>
        </aside>

        {/* ── Main content ── */}
        <section className="min-w-0 flex-1 space-y-6">
          {children}
        </section>
      </div>

      {/* AI Assistant floating */}
      <AiAssistant locale={locale} />
    </div>
  );
}

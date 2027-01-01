import { connection } from "next/server";
import { setRequestLocale } from "next-intl/server";
import { getGalleryWorks, getMilestones, getPressReleases, getTestimonials, getWorks } from "@/src/lib/content";
import { getDb } from "@/src/lib/db";

export const dynamic = "force-dynamic";

const NAV_CARDS = [
  { href: "press", label: "Press Releases", icon: "📰", color: "from-saffron/20 to-orange-500/10", border: "border-saffron/30" },
  { href: "works", label: "Key Works", icon: "🏗️", color: "from-bjpgreen/20 to-green-500/10", border: "border-bjpgreen/30" },
  { href: "gallery", label: "Works Gallery", icon: "🖼️", color: "from-blue-500/20 to-blue-400/10", border: "border-blue-500/30" },
  { href: "journey", label: "Journey", icon: "🛤️", color: "from-purple-500/20 to-purple-400/10", border: "border-purple-500/30" },
  { href: "testimonials", label: "Testimonials", icon: "💬", color: "from-pink-500/20 to-pink-400/10", border: "border-pink-500/30" },
  { href: "submissions", label: "Contact Msgs", icon: "📩", color: "from-amber-500/20 to-amber-400/10", border: "border-amber-500/30" },
  { href: "settings", label: "Settings", icon: "⚙️", color: "from-gray-500/20 to-gray-400/10", border: "border-gray-500/30" },
];

export default async function AdminDashboardPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale } = await params;
  await searchParams;
  await connection();
  setRequestLocale(locale);

  const [works, milestones, galleryWorks, testimonials, press] = await Promise.all([
    getWorks(),
    getMilestones(),
    getGalleryWorks(),
    getTestimonials(),
    getPressReleases(),
  ]);

  const db = getDb();
  const dbAvailable = db !== null;
  let submissions = 0;
  if (db) {
    try { submissions = await db.contactSubmission.count(); } catch { /* ignore */ }
  }

  const stats = [
    { label: "Press Releases", value: press.length, icon: "📰", color: "text-saffron" },
    { label: "Works", value: works.length, icon: "🏗️", color: "text-bjpgreen" },
    { label: "Works Gallery", value: galleryWorks.length, icon: "🖼️", color: "text-blue-400" },
    { label: "Journey Milestones", value: milestones.length, icon: "🛤️", color: "text-purple-400" },
    { label: "Testimonials", value: testimonials.length, icon: "💬", color: "text-pink-400" },
    { label: "Contact Messages", value: submissions, icon: "📩", color: "text-amber-400" },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome banner */}
      <div className="relative overflow-hidden rounded-2xl border border-saffron/20 bg-gradient-to-r from-saffron/10 via-orange-500/5 to-bjpgreen/10 p-6">
        <div className="relative z-10">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-[var(--text-primary)]">
                Welcome back 👋
              </h1>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                Admin panel for <span className="font-semibold text-saffron">Shobha Sunil Pardeshi</span> — Ward 13, Talegaon Dabhade
              </p>
            </div>
            <div className="shrink-0 rounded-full bg-saffron/15 px-3 py-1.5 text-xs font-semibold text-saffron ring-1 ring-saffron/30">
              BJP Admin
            </div>
          </div>

          {/* BJP bar */}
          <div className="mt-4 flex h-1 w-full overflow-hidden rounded-full">
            <span className="h-full bg-saffron" style={{ width: "70%" }} />
            <span className="h-full bg-bjpgreen" style={{ width: "30%" }} />
          </div>

          {!dbAvailable && (
            <div className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-600 dark:text-amber-300">
              ⚠️ <strong>No database connected.</strong> Content is showing fallback data. Add <code className="font-mono bg-amber-500/10 px-1 rounded">DATABASE_URL</code> to <code className="font-mono bg-amber-500/10 px-1 rounded">.env</code> and run <code className="font-mono bg-amber-500/10 px-1 rounded">npx prisma db push</code> to enable saving.
            </div>
          )}
        </div>
      </div>

      {/* Stats grid */}
      <div>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-widest text-[var(--text-secondary)]">
          Content Overview
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {stats.map(({ label, value, icon, color }) => (
            <div
              key={label}
              className="glass-card flex flex-col items-center justify-center gap-1 py-5 text-center"
            >
              <span className="text-2xl">{icon}</span>
              <span className={`text-3xl font-bold ${color}`}>{value}</span>
              <span className="text-xs text-[var(--text-secondary)] leading-tight">{label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Quick access cards */}
      <div>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-widest text-[var(--text-secondary)]">
          Quick Access
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {NAV_CARDS.map(({ href, label, icon, color, border }) => (
            <a
              key={href}
              href={href}
              className={`glass-card border ${border} bg-gradient-to-br ${color} flex items-center gap-3 hover:-translate-y-0.5 transition-transform`}
            >
              <span className="text-2xl">{icon}</span>
              <span className="text-sm font-medium text-[var(--text-primary)]">{label}</span>
            </a>
          ))}
        </div>
      </div>

      {/* AI features panel */}
      <div className="glass-card border border-saffron/20 bg-gradient-to-br from-saffron/5 to-transparent">
        <div className="flex items-center gap-3 mb-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-saffron text-white text-sm font-bold">AI</div>
          <div>
            <h2 className="text-base font-semibold text-[var(--text-primary)]">Civi AI — TDMC Corporator Assistant</h2>
            <p className="text-xs text-[var(--text-secondary)]">
              तालुका परिषद पार्षद शोभा सुनील परदेशी यांच्या कार्यासाठी समर्पित साहाय्यक · Available on every page via the floating button
            </p>
          </div>
        </div>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: "✍️", titleEn: "Write Descriptions", titleMr: "वर्णन लिहा", descEn: "Auto-generate English & Marathi descriptions from titles", descMr: "शीर्षकावरून इंग्रजी व मराठी वर्णन तयार करा" },
            { icon: "📸", titleEn: "Image Captions", titleMr: "फोटो कॅप्शन", descEn: "Generate captions for uploaded photos and gallery items", descMr: "अपलोड केलेल्या फोटो व गॅलरीसाठी कॅप्शन तयार करा" },
            { icon: "📰", titleEn: "Press Summaries", titleMr: "प्रेस सारांश", descEn: "Draft press release summaries with one click", descMr: "एका क्लिकवर प्रेस रिलीजचा सारांश तयार करा" },
            { icon: "💬", titleEn: "Admin Chat", titleMr: "संवाद", descEn: "Ask anything about managing the site or generating content", descMr: "संकेतस्थळ व्यवस्थापन किंवा मजकूर तयारीबद्दल विचारा" },
          ].map(({ icon, titleEn, titleMr, descEn, descMr }) => (
            <div key={titleEn} className="rounded-xl border border-white/10 bg-white/5 p-3">
              <p className="text-lg mb-1">{icon}</p>
              <p className="text-xs font-semibold text-[var(--text-primary)]">{titleEn}</p>
              <p className="text-[11px] font-semibold text-saffron/90">{titleMr}</p>
              <p className="mt-0.5 text-xs text-[var(--text-secondary)] leading-relaxed">{descEn}</p>
              <p className="mt-0.5 text-[11px] text-[var(--text-secondary)] leading-relaxed">{descMr}</p>
            </div>
          ))}
        </div>
        <p className="mt-3 text-xs text-[var(--text-secondary)]">
          👉 Click the <span className="text-saffron font-semibold">Civi AI</span> button (bottom-right) to start chatting in English or Marathi.
          Use the <span className="text-saffron font-semibold">✨ Civi AI Generate</span> buttons inside each content form.
        </p>
      </div>
    </div>
  );
}


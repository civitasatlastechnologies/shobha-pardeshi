// Shared shell components for all admin pages — consistent light-mode design

export function PageHeader({
  icon,
  title,
  subtitle,
  count,
  dbAvailable,
  saved,
  error,
}: {
  icon: string;
  title: string;
  subtitle?: string;
  count?: number;
  dbAvailable?: boolean;
  saved?: string;
  error?: string;
}) {
  return (
    <div className="mb-6">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-saffron/10 text-xl">
          {icon}
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-black text-slate-800">{title}</h1>
            {count !== undefined && (
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-500">
                {count}
              </span>
            )}
          </div>
          {subtitle && <p className="text-sm text-slate-500">{subtitle}</p>}
        </div>
      </div>

      {dbAvailable === false && (
        <div className="mt-3 flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-700">
          <span>⚠️</span>
          <span>
            <strong>No database.</strong> Changes won&apos;t save. Add{" "}
            <code className="font-mono bg-amber-100 px-1 rounded">DATABASE_URL</code> to{" "}
            <code className="font-mono bg-amber-100 px-1 rounded">.env</code>
          </span>
        </div>
      )}
      {saved && (
        <div className="mt-3 flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 px-4 py-2.5 text-xs text-green-700">
          ✅ Saved successfully
        </div>
      )}
      {error && (
        <div className="mt-3 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-700">
          ❌ Save failed — check database connection
        </div>
      )}
    </div>
  );
}

export function AdminCard({
  children,
  title,
  badge,
  accent = false,
}: {
  children: React.ReactNode;
  title?: string;
  badge?: React.ReactNode;
  accent?: boolean;
}) {
  return (
    <div
      className={`rounded-2xl border p-5 ${
        accent
          ? "border-saffron/30 bg-gradient-to-br from-saffron/5 to-orange-50/50"
          : "border-slate-200 bg-white shadow-sm"
      }`}
    >
      {title && (
        <div className="mb-4 flex items-center justify-between">
          <h2 className={`text-sm font-bold ${accent ? "text-saffron" : "text-slate-700"}`}>
            {title}
          </h2>
          {badge}
        </div>
      )}
      {children}
    </div>
  );
}

export function FieldGroup({ children }: { children: React.ReactNode }) {
  return <div className="space-y-4">{children}</div>;
}

export function FieldRow({ children }: { children: React.ReactNode }) {
  return <div className="grid gap-3 sm:grid-cols-2">{children}</div>;
}

export function FieldLabel({ children, required }: { children: React.ReactNode; required?: boolean }) {
  return (
    <label className="block text-xs font-semibold text-slate-600 mb-1">
      {children}
      {required && <span className="ml-1 text-red-500">*</span>}
    </label>
  );
}

export function SaveButton({ label = "💾 Save" }: { label?: string }) {
  return (
    <button
      type="submit"
      className="rounded-xl bg-gradient-to-r from-saffron to-orange-400 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-saffron/20 hover:opacity-90 transition-opacity"
    >
      {label}
    </button>
  );
}

export function DeleteButton({ label = "🗑️ Delete" }: { label?: string }) {
  return (
    <button
      type="submit"
      className="rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-xs font-semibold text-red-600 hover:bg-red-100 transition-colors"
    >
      {label}
    </button>
  );
}

export function StatusBadge({ visible }: { visible: boolean }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
        visible
          ? "bg-green-100 text-green-700"
          : "bg-slate-100 text-slate-500"
      }`}
    >
      {visible ? "● Live" : "○ Hidden"}
    </span>
  );
}

// Highlight tiles (ward number, elected year, works completed). Labels are
// passed in already localized from the page's next-intl messages.

export interface StatItem {
  label: string;
  value: string;
}

export default function StatsBar({ items }: { items: StatItem[] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {items.map(({ label, value }) => (
        <div key={label} className="glass-card text-center">
          <p className="text-3xl font-bold text-saffron">{value}</p>
          <p className="mt-1 text-xs font-medium uppercase tracking-widest text-[var(--text-secondary)]">
            {label}
          </p>
        </div>
      ))}
    </div>
  );
}

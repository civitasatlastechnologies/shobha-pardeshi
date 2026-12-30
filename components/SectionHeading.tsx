// Bilingual section heading. The title/subtitle strings come from
// messages/en.json | messages/mr.json via next-intl on the calling page, so
// the component itself stays locale-agnostic.

export default function SectionHeading({
  title,
  subtitle,
  align = "center",
}: {
  title: string;
  subtitle?: string;
  align?: "center" | "left";
}) {
  return (
    <div
      className={`mb-8 ${
        align === "center" ? "text-center" : "text-left"
      }`}
    >
      <h2 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
        {title}
      </h2>
      {subtitle ? (
        <p className="mt-2 text-sm text-[var(--text-secondary)] sm:text-base">
          {subtitle}
        </p>
      ) : null}
    </div>
  );
}

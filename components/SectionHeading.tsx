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
      <div
        className="mt-3 flex items-center gap-2"
        style={{ justifyContent: align === "center" ? "center" : "flex-start" }}
      >
        <div className="h-1 w-12 rounded-full saffron-gradient" />
        <div className="h-1 w-4 rounded-full green-gradient" />
      </div>
      {subtitle ? (
        <p className="mt-2 text-sm text-[var(--text-secondary)] sm:text-base">
          {subtitle}
        </p>
      ) : null}
    </div>
  );
}

// Frosted glassmorphism card with a saffron accent bar, used across every
// content section of the public pages.

export default function GlassCard({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`glass-card relative overflow-hidden ${className}`}>
      <span
        aria-hidden
        className="saffron-gradient absolute inset-x-0 top-0 h-1"
      />
      {children}
    </div>
  );
}

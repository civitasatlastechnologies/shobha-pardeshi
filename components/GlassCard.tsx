// Frosted glassmorphism card with a saffron accent top bar.
// Border-radius is controlled by .glass-card in globals.css (0.625rem).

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

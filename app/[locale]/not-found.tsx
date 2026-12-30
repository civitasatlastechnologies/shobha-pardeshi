import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 px-4 text-center">
      <h2 className="text-4xl font-bold text-saffron">404</h2>
      <p className="text-[var(--text-secondary)]">Page not found.</p>
      <Link
        href="/"
        className="saffron-gradient rounded-full px-6 py-2.5 text-sm font-semibold text-white"
      >
        Back to Home
      </Link>
    </div>
  );
}

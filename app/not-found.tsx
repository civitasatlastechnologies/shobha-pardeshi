export default function NotFound() {
  return (
    <html lang="en">
      <body className="flex min-h-screen items-center justify-center bg-navy text-white">
        <main className="glass-card text-center">
          <h1 className="text-2xl font-bold">404 — Page not found</h1>
          <p className="mt-2 text-sm text-white/70">
            The page you are looking for does not exist.
          </p>
        </main>
      </body>
    </html>
  );
}

import Link from "next/link";

// Shown for addresses outside the language routes. The root layout renders no
// <html> of its own (see app/layout.tsx), so this page brings its own.
export default function RootNotFound() {
  return (
    <html lang="de">
      <body className="relative bg-background text-foreground antialiased">
        <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
          <h1 className="text-2xl font-semibold">404</h1>
          <Link href="/de" className="ghost-button">
            GoldHelwah
          </Link>
        </main>
      </body>
    </html>
  );
}

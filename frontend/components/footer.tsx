import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-border bg-background">
      <div className="mx-auto flex w-full max-w-[1400px] min-w-0 flex-col gap-3 px-6 py-4 sm:flex-row sm:items-center sm:justify-between lg:px-10">
        <p className="min-w-0 text-sm text-muted">
          © 2026 devstoolbox.online
        </p>
        <div className="flex min-w-0 flex-wrap items-center gap-4">
          <Link
            href="/privacy"
            className="text-sm text-secondary transition-colors hover:text-foreground"
          >
            Privacy
          </Link>
        </div>
      </div>
    </footer>
  );
}

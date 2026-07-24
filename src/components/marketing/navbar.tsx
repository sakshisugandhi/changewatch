import Link from "next/link";
import { Radar } from "lucide-react";

export function MarketingNav() {
  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--surface)]/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-6.5 w-6.5 items-center justify-center rounded-md bg-[var(--accent)]">
            <Radar className="h-4 w-4 text-white" strokeWidth={2.5} />
          </div>
          <span className="text-[15px] font-semibold text-[var(--foreground)]">ChangeWatch</span>
        </Link>

        <nav className="hidden items-center gap-7 text-[13.5px] font-medium text-[var(--muted)] md:flex">
          <a href="#use-cases" className="hover:text-[var(--foreground)]">Features</a>
          <a href="#pricing" className="hover:text-[var(--foreground)]">Pricing</a>
          <a href="https://github.com" className="hover:text-[var(--foreground)]">Docs</a>
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/login"
            className="rounded-lg px-3 py-2 text-[13.5px] font-medium text-[var(--foreground)] hover:bg-[var(--surface-sunken)]"
          >
            Sign in
          </Link>
          <Link
            href="/signup"
            className="rounded-lg bg-[var(--accent)] px-3.5 py-2 text-[13.5px] font-medium text-white hover:bg-[var(--accent-hover)]"
          >
            Start free
          </Link>
        </div>
      </div>
    </header>
  );
}

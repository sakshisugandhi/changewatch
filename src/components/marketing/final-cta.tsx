import Link from "next/link";

export function FinalCta() {
  return (
    <section className="mx-auto max-w-6xl px-6 pb-4">
      <div className="rounded-2xl bg-[var(--sidebar-bg)] px-8 py-14 text-center">
        <h2 className="text-[26px] font-semibold text-white">Start watching what matters.</h2>
        <p className="mx-auto mt-2 max-w-md text-[14px] text-[var(--sidebar-text)]">
          Free for up to 3 monitors. No credit card required.
        </p>
        <Link
          href="/signup"
          className="mt-6 inline-block rounded-lg bg-[var(--accent)] px-6 py-3 text-[14px] font-medium text-white hover:bg-[var(--accent-hover)]"
        >
          Start monitoring free
        </Link>
      </div>
    </section>
  );
}

export function MarketingFooter() {
  return (
    <footer className="mx-auto mt-6 max-w-6xl px-6 py-10">
      <div className="flex flex-col items-center justify-between gap-4 border-t border-[var(--border)] pt-8 text-[13px] text-[var(--muted)] md:flex-row">
        <span>© 2026 ChangeWatch. All rights reserved.</span>
        <div className="flex gap-5">
          <a href="#" className="hover:text-[var(--foreground)]">Product</a>
          <a href="#" className="hover:text-[var(--foreground)]">Company</a>
          <a href="#" className="hover:text-[var(--foreground)]">Legal</a>
          <a href="https://github.com" className="hover:text-[var(--foreground)]">GitHub</a>
        </div>
      </div>
    </footer>
  );
}

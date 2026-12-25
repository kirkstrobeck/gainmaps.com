export function SkipLink() {
  return (
    <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded-[var(--radius)] focus:bg-[var(--accent)] focus:px-4 focus:py-2 focus:text-[var(--accent-foreground)]">
      Skip to content
    </a>
  );
}

/** Sits right after the nav, so every page that has the nav has a skip destination. */
export function SkipTarget() {
  return <span id="main-content" tabIndex={-1} className="block scroll-mt-16" />;
}

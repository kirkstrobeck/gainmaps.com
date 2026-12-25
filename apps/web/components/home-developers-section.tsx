import { InstallSwitcher } from "@/components/install-switcher";
import { UltraSkillCard } from "@/components/ultra-skill-card";

export function HomeDevelopersSection() {
  return (
    <section className="border-t border-[var(--border)] pt-12">
      <h2 className="font-display text-2xl font-bold">
        For developers
      </h2>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--muted)]">
        Build gain map encoding into your pipeline or CI. MIT licensed, 100% test coverage, available via Docker, npm, Homebrew, and curl.
      </p>
      <div className="mt-2 flex flex-wrap gap-2 text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--muted)]">
        {["Docker", "npm", "Homebrew", "curl", "CLI", "MIT licensed", "100% test coverage"].map((kw) => (
          <span key={kw} className="rounded border border-[var(--border)] px-2 py-0.5">{kw}</span>
        ))}
      </div>

      <div className="mt-6">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-xl font-semibold">From the terminal</h3>
          <a href="/developers#cli" className="text-sm text-[var(--accent)] hover:opacity-75 transition">Learn more →</a>
        </div>
        <p className="mt-1 text-sm leading-6 text-[var(--muted)]">
          Batch-encode gain map images without a browser.
        </p>
        <div className="mt-4">
          <InstallSwitcher surface="home" />
        </div>
      </div>

      <div className="mt-8">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-xl font-semibold">Add Ultra text to your project</h3>
          <a href="/developers#agent-skill" className="text-sm text-[var(--accent)] hover:opacity-75 transition">Learn more →</a>
        </div>
        <UltraSkillCard hideHeading />
      </div>
    </section>
  );
}

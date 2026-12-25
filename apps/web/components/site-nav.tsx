"use client";

import Link from "next/link";
import { GitHubIcon } from "@/components/icons";
import { usePathname } from "next/navigation";
import { useState } from "react";

import { NavMobileMenu } from "@/components/nav-mobile-menu";
import { NavPill } from "@/components/nav-pill";
import { ShareCluster } from "@/components/nav-share-cluster";
import { UltraIcon } from "@/components/ultra-icon";
import { UltraWord } from "@/components/ultra-word";
import { ANALYTICS_EVENTS, track } from "@/lib/analytics";
import { FOCUS, LINKS, NAV_ACTION_TEXT } from "@/lib/nav-links";
import { TEXT_ULTRA_INTENSITY } from "@/lib/text-ultra";
import { cn } from "@/lib/utils";
import { openDisplayCheck } from "@/lib/display-check-store";
import { SHOW_APPEARANCE_CONTROLS } from "@/lib/site-appearance-controls";
import { readSiteIntensity, writeSiteAppearance, type SiteMode, type SiteUltra } from "@/lib/site-appearance";
import { useSiteMode, useSiteUltra } from "@/lib/use-site-appearance";

export function SiteNav() {
  const pathname = usePathname();
  const mode = useSiteMode();
  const ultra = useSiteUltra();
  const [menuOpen, setMenuOpen] = useState(false);

  function handleDisplayCheckOpen(surface: string) {
    track(ANALYTICS_EVENTS.displayCheckOpened, { surface });
    openDisplayCheck();
  }

  function commit(next: { mode?: SiteMode; ultra?: SiteUltra }) {
    writeSiteAppearance({
      mode:      next.mode  ?? mode,
      ultra:     next.ultra ?? ultra,
      intensity: readSiteIntensity(),
    });
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[color-mix(in_srgb,var(--background)_88%,transparent)] backdrop-blur-md">
      <nav className="mx-auto flex min-h-[52px] max-w-none items-center justify-between gap-3 px-4 sm:px-6 min-[1000px]:min-h-[58px] min-[1000px]:px-8 2xl:px-12">

        {/* Wordmark */}
        <Link
          href="/"
          className={cn("shrink-0 font-display text-[17px] font-[600] [font-variation-settings:'wdth'_100] tracking-[-0.01em] text-[color:var(--foreground)] transition hover:opacity-80", FOCUS)}
        >
          <UltraWord text="Gainmaps" typeClassName="font-display text-[17px] font-[600] [font-variation-settings:'wdth'_100] tracking-[-0.01em]" intensity={TEXT_ULTRA_INTENSITY} />
        </Link>

        {/* Desktop links + controls */}
        <div className="hidden min-w-0 items-center gap-4 min-[1000px]:flex">
          {LINKS.map(({ href, label }) => {
            const active = pathname != null && (pathname === href || pathname.startsWith(`${href}/`));
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "whitespace-nowrap text-sm font-medium transition",
                  FOCUS,
                  active ? "text-[var(--accent)]" : "text-[var(--muted)] hover:text-[color:var(--foreground)]",
                )}
              >
                {label}
              </Link>
            );
          })}

          <div className="h-4 w-px shrink-0 bg-[var(--border)]" aria-hidden />

          {SHOW_APPEARANCE_CONTROLS && (
            <>
              <NavPill
                label="Color mode"
                leftLabel="DARK" rightLabel="LIGHT"
                leftActive={mode === "dark"}
                onToggle={() => commit({ mode: mode === "dark" ? "light" : "dark" })}
              />
              <NavPill
                label="Ultra display"
                leftLabel="SDR" rightLabel="ULTRA"
                leftActive={ultra === "off"}
                onToggle={() => commit({ ultra: ultra === "off" ? "on" : "off" })}
              />
            </>
          )}

          <ShareCluster />

          <button
            type="button"
            onClick={() => handleDisplayCheckOpen("nav")}
            className={cn("inline-flex h-8 shrink-0 items-center whitespace-nowrap text-[var(--muted)] transition hover:text-[color:var(--foreground)]", NAV_ACTION_TEXT, FOCUS)}
          >
            Display check
          </button>

          <a
            href="https://github.com/kirkstrobeck/gainmaps"
            aria-label="GitHub"
            target="_blank"
            rel="noopener noreferrer"
            className={cn("flex items-center text-[var(--muted)] transition hover:text-[color:var(--foreground)]", FOCUS)}
          >
            <UltraIcon size={18}><GitHubIcon /></UltraIcon>
          </a>
        </div>

        {/* Mobile: menu button only (no NavPill when appearance controls hidden) */}
        <div className="flex items-center gap-3 min-[1000px]:hidden">
          {SHOW_APPEARANCE_CONTROLS && (
            <NavPill
              label="Ultra display"
              leftLabel="SDR" rightLabel="ULTRA"
              leftActive={ultra === "off"}
              onToggle={() => commit({ ultra: ultra === "off" ? "on" : "off" })}
            />
          )}
          <button
            type="button"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((v) => !v)}
            className={cn("inline-flex size-9 items-center justify-center rounded-[calc(var(--radius)-2px)] text-[var(--muted)] transition hover:bg-[var(--panel)] hover:text-[color:var(--foreground)]", FOCUS)}
          >
            <svg width="20" height="14" viewBox="0 0 20 14" fill="none" aria-hidden>
              <line x1="0" y1="2" x2="20" y2="2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              <line x1="0" y1="12" x2="20" y2="12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      {menuOpen && (
        <NavMobileMenu
          pathname={pathname}
          mode={mode}
          onToggleMode={() => commit({ mode: mode === "dark" ? "light" : "dark" })}
          onDisplayCheck={() => handleDisplayCheckOpen("nav_menu")}
          onClose={() => setMenuOpen(false)}
        />
      )}
    </header>
  );
}

"use client";

import Link from "next/link";

import { NavPill } from "@/components/nav-pill";
import { ShareCluster } from "@/components/nav-share-cluster";
import { UltraIcon } from "@/components/ultra-icon";
import { FOCUS, LINKS, NAV_ACTION_TEXT, isActiveLink } from "@/lib/nav-links";
import type { SiteMode } from "@/lib/site-appearance";
import { SHOW_APPEARANCE_CONTROLS } from "@/lib/site-appearance-controls";
import { cn } from "@/lib/utils";

type Props = {
  pathname: string | null;
  mode: SiteMode;
  onToggleMode: () => void;
  onDisplayCheck: () => void;
  onClose: () => void;
};

export function NavMobileMenu({ pathname, mode, onToggleMode, onDisplayCheck, onClose }: Props) {
  return (
      <div className="border-t border-[var(--border)] bg-[var(--panel)] px-4 py-3 min-[1000px]:hidden">
        {LINKS.map(({ href, label, Icon }) => (
          <Link
            key={href}
            href={href}
            onClick={onClose}
            aria-current={isActiveLink(pathname, href) ? "page" : undefined}
            className={cn(
              "flex items-center gap-3 rounded-[var(--radius)] px-3 py-2.5 text-sm font-medium transition hover:bg-[color-mix(in_srgb,var(--accent)_8%,transparent)] hover:text-[var(--accent)]",
              isActiveLink(pathname, href) ? "text-[var(--accent)]" : "text-[var(--muted)]",
            )}
          >
            <UltraIcon size={16}><Icon /></UltraIcon>
            {label}
          </Link>
        ))}
        <div className="mt-3 grid min-w-0 gap-2 border-t border-[var(--border)] pt-3">
          {SHOW_APPEARANCE_CONTROLS && (
            <NavPill
              label="Color mode"
              leftLabel="DARK" rightLabel="LIGHT"
              leftActive={mode === "dark"}
              onToggle={onToggleMode}
            />
          )}
          <ShareCluster menu />
          <button
            type="button"
            onClick={() => { onDisplayCheck(); onClose(); }}
            className={cn("inline-flex h-9 w-full items-center justify-center whitespace-nowrap rounded-[calc(var(--radius)-3px)] border border-[color-mix(in_srgb,var(--border)_82%,var(--foreground)_18%)] bg-[color-mix(in_srgb,var(--panel)_90%,var(--foreground)_10%)] px-3 text-[color:var(--foreground)] shadow-[inset_0_1px_0_color-mix(in_srgb,var(--foreground)_10%,transparent)] transition-colors duration-150 hover:border-[color-mix(in_srgb,var(--accent)_45%,var(--border))] hover:bg-[color-mix(in_srgb,var(--panel)_82%,var(--accent)_18%)] active:translate-y-px", NAV_ACTION_TEXT, FOCUS)}
          >
            Display check
          </button>
        </div>
      </div>
  );
}

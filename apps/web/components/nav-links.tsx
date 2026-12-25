import Link from "next/link";

import { FOCUS, LINKS, isActiveLink } from "@/lib/nav-links";
import { cn } from "@/lib/utils";

export function NavLinks({ pathname }: { pathname: string | null }) {
  return LINKS.map(({ href, label }) => {
    const active = isActiveLink(pathname, href);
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
  });
}

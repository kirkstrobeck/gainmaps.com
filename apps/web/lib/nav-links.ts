import {
  SwapHorizIcon as ConvertIcon,
  PhotoIcon as GalleryIcon,
  DescriptionIcon as DocsIcon,
  TerminalIcon as DevIcon,
} from "@/components/icons";

export const LINKS = [
  { href: "/convert",    label: "Convert",    Icon: ConvertIcon    },
  { href: "/photos",     label: "Gallery",    Icon: GalleryIcon    },
  { href: "/docs",       label: "Docs",       Icon: DocsIcon       },
  { href: "/developers", label: "Developers", Icon: DevIcon        },
] as const;

export const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]";

export const NAV_ACTION_TEXT = "nav-action-control";

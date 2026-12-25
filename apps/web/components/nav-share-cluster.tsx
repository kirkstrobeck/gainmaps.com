"use client";

import {
  ContentCopyIcon as CopyFilled,
  CheckIcon as CheckFilled,
  OpenInNewIcon as Share2Filled,
  ProductHuntIcon,
  ArrowUpwardIcon,
} from "@/components/icons";
import { useState, useCallback, useEffect } from "react";

import { UltraIcon } from "@/components/ultra-icon";
import { PRODUCT_HUNT_URL } from "@/lib/product-hunt";
import { ANALYTICS_EVENTS, track } from "@/lib/analytics";
import { NAV_ACTION_TEXT } from "@/lib/nav-links";
import { cn } from "@/lib/utils";

const navActionBase =
  "inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-[calc(var(--radius)-3px)] border transition-colors duration-150 active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]";

const shareButtonClass = cn(
  navActionBase,
  NAV_ACTION_TEXT,
  "h-8 w-[7rem] gap-1.5 border-[color-mix(in_srgb,var(--border)_82%,var(--foreground)_18%)] bg-[color-mix(in_srgb,var(--panel)_90%,var(--foreground)_10%)] px-2.5 text-[color:var(--foreground)] shadow-[inset_0_1px_0_color-mix(in_srgb,var(--foreground)_10%,transparent)] hover:border-[color-mix(in_srgb,var(--accent)_45%,var(--border))] hover:bg-[color-mix(in_srgb,var(--panel)_82%,var(--accent)_18%)]",
);

const productHuntButtonClass = cn(
  shareButtonClass,
  "border-[#da552f]/60 bg-[color-mix(in_srgb,#da552f_14%,var(--panel))] text-[#ff8a3d] hover:border-[#da552f] hover:bg-[color-mix(in_srgb,#da552f_20%,var(--panel))] hover:text-[#ff9f5a]",
);

const menuShareButtonClass = cn(
  navActionBase,
  NAV_ACTION_TEXT,
  "h-9 min-w-0 gap-1.5 border-[color-mix(in_srgb,var(--border)_82%,var(--foreground)_18%)] bg-[color-mix(in_srgb,var(--panel)_90%,var(--foreground)_10%)] px-2.5 text-[color:var(--foreground)] shadow-[inset_0_1px_0_color-mix(in_srgb,var(--foreground)_10%,transparent)] hover:border-[color-mix(in_srgb,var(--accent)_45%,var(--border))] hover:bg-[color-mix(in_srgb,var(--panel)_82%,var(--accent)_18%)]",
);

const menuProductHuntButtonClass = cn(
  menuShareButtonClass,
  "border-[#da552f]/60 bg-[color-mix(in_srgb,#da552f_14%,var(--panel))] text-[#ff8a3d] hover:border-[#da552f] hover:bg-[color-mix(in_srgb,#da552f_20%,var(--panel))] hover:text-[#ff9f5a]",
);

type ShareClusterProps = {
  menu?: boolean;
};

export function ShareCluster({ menu = false }: ShareClusterProps = {}) {
  const [copied, setCopied] = useState(false);
  const [canShare, setCanShare] = useState(false);

  useEffect(() => {
    setCanShare(typeof navigator.share === "function");
  }, []);

  const handleShare = useCallback(async () => {
    try {
      await navigator.share({ title: document.title, url: window.location.href });
      track(ANALYTICS_EVENTS.shareAction, { action: "native_share", surface: menu ? "nav_menu" : "nav", status: "success" });
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") {
        track(ANALYTICS_EVENTS.shareAction, { action: "native_share", surface: menu ? "nav_menu" : "nav", status: "aborted" });
        return;
      }
      track(ANALYTICS_EVENTS.shareAction, { action: "native_share", surface: menu ? "nav_menu" : "nav", status: "failed" });
    }
  }, [menu]);

  const handleCopy = useCallback(async () => {
    await navigator.clipboard.writeText(window.location.href);
    track(ANALYTICS_EVENTS.shareAction, { action: "copy_link", surface: menu ? "nav_menu" : "nav", status: "success" });
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [menu]);

  const actionClass = menu ? menuShareButtonClass : shareButtonClass;
  const productHuntClass = menu ? menuProductHuntButtonClass : productHuntButtonClass;

  return (
    <div className={menu ? "grid min-w-0 grid-cols-3 gap-2" : "flex items-center gap-1.5"}>
      {canShare ? (
        <button type="button" className={actionClass} aria-label="Share" onClick={handleShare}>
          <UltraIcon size={15}><Share2Filled /></UltraIcon>
          Share
        </button>
      ) : null}
      <button
        type="button"
        className={copied ? cn(actionClass, "border-[color-mix(in_srgb,var(--success,var(--accent))_40%,var(--border))] text-[color:var(--success,var(--accent))]") : actionClass}
        aria-label="Copy link"
        onClick={handleCopy}
      >
        <UltraIcon size={15}>{copied ? <CheckFilled /> : <CopyFilled />}</UltraIcon>
        {copied ? "Copied" : "Copy link"}
      </button>
      <a
        href={PRODUCT_HUNT_URL}
        target="_blank"
        rel="noopener noreferrer"
        className={productHuntClass}
        aria-label="Upvote on Product Hunt"
        title="Upvote on Product Hunt"
        onClick={() => track(ANALYTICS_EVENTS.productHuntClicked, { surface: menu ? "nav_menu" : "nav" })}
      >
        <ProductHuntIcon size={15} aria-hidden />
        <span>Upvote</span>
        <ArrowUpwardIcon size={13} aria-hidden />
      </a>
    </div>
  );
}

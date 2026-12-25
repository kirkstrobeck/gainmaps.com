"use client";

import { useSyncExternalStore } from "react";

import {
  readSiteMode,
  readSiteUltra,
  subscribeSiteAppearance,
  type SiteMode,
  type SiteUltra,
} from "@/lib/site-appearance";

export function useSiteMode(): SiteMode {
  return useSyncExternalStore(subscribeSiteAppearance, readSiteMode,
    /* v8 ignore next */
    () => "dark");
}

export function useSiteUltra(): SiteUltra {
  return useSyncExternalStore(subscribeSiteAppearance, readSiteUltra,
    /* v8 ignore next */
    () => "on");
}

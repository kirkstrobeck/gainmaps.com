// Shared browser launch for the audit scripts.
import { createRequire } from "node:module";
import { existsSync, readdirSync } from "node:fs";

const require = createRequire(new URL("../../apps/web/package.json", import.meta.url));
export const { chromium, devices } = require("@playwright/test");

function systemChromium() {
  const root = process.env.PLAYWRIGHT_BROWSERS_PATH;
  if (!root || !existsSync(root)) return undefined;
  const dir = readdirSync(root).find((name) => name.startsWith("chromium-"));
  return dir ? `${root}/${dir}/chrome-linux/chrome` : undefined;
}

export function launch() {
  return chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE_PATH ?? systemChromium() });
}

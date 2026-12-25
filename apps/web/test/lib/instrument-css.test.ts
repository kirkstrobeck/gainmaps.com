import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const STYLES = join(process.cwd(), "app/styles/instrument.css");

describe("seam instrument styles", () => {
  it("keeps the comparison seam and handle above both layers", async () => {
    const css = await readFile(STYLES, "utf8");
    expect(css).toMatch(/\.inst-seam\s*\{[^}]*position:\s*absolute/);
    expect(css).toMatch(/\.inst-seam\s*\{[^}]*z-index:\s*2/);
    expect(css).toMatch(/\.inst-handle\s*\{[^}]*z-index:\s*3/);
  });

  it("animates the seam when a snap button is used", async () => {
    const css = await readFile(STYLES, "utf8");
    expect(css).toMatch(/\.inst--animating \.inst-sdr\s*\{[^}]*transition:\s*clip-path/);
    expect(css).toMatch(/\.inst--animating \.inst-handle\s*\{[^}]*transition:\s*left/);
  });
});

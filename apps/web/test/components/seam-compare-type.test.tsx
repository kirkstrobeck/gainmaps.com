import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { SeamCompareType } from "@/components/seam-compare";

vi.mock("@/components/seam-corner-buttons", () => ({
  SeamCornerButtons: ({ seamSide, snapTo }: { seamSide: string | null; snapTo: (p: number) => void }) => (
    <div>
      <button onClick={() => snapTo(100)} aria-label="Show Standard" aria-pressed={seamSide === "sdr"}>SDR</button>
      <button onClick={() => snapTo(50)} aria-label="Show Middle" aria-pressed={seamSide === null}>Middle</button>
      <button onClick={() => snapTo(0)} aria-label="Show Ultra" aria-pressed={seamSide === "ultra"}>Ultra</button>
    </div>
  ),
}));

vi.mock("@/components/ultra-word", () => ({
  UltraWord: ({ text }: { text: string }) => <span className="ultra-word">{text}</span>,
}));


describe("SeamCompareType", () => {
  it("renders plain SDR text and UltraWord only on the Ultra side", () => {
    const { container } = render(<SeamCompareType />);
    const sdrLayer = container.querySelector(".inst-sdr");
    const ultraLayer = container.querySelector(".inst > .inst-layer:not(.inst-sdr)");
    expect(sdrLayer).toHaveClass("inst-type-sdr-layer");
    expect(sdrLayer?.querySelector(".inst-type-std")).toHaveTextContent("Ultra");
    expect(sdrLayer?.querySelector(".ultra-word")).toBeNull();
    expect(sdrLayer?.querySelector("canvas")).toBeNull();
    expect(sdrLayer?.querySelector("svg")).toBeNull();
    expect(ultraLayer?.querySelector(".ultra-word")).toHaveTextContent("Ultra");
    expect(screen.queryByRole("button", { name: "Show Ultra" })).toBeNull();
  });
});

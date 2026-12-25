import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { SeamComparePhoto } from "@/components/seam-compare";
import { PHOTOS } from "@/lib/photos/catalog";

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

const photo = PHOTOS[0]!;

describe("SeamComparePhoto", () => {
  it("renders SDR and Ultra images", () => {
    render(<SeamComparePhoto photo={photo} />);
    expect(screen.getByAltText(`${photo.alt}, Standard`)).toBeInTheDocument();
    expect(screen.getByAltText(`${photo.alt}, Ultra`)).toBeInTheDocument();
  });

  it("uses the 400w file as the src fallback", () => {
    render(<SeamComparePhoto photo={photo} />);
    expect(screen.getByAltText(`${photo.alt}, Standard`).getAttribute("src")).toContain("standard-400.jpg");
    expect(screen.getByAltText(`${photo.alt}, Ultra`).getAttribute("src")).toContain("gainmap-400.jpg");
  });

  it("defers the ultra layer src until near the viewport", () => {
    class IO {
      observe(): void {}
      disconnect(): void {}
    }
    vi.stubGlobal("IntersectionObserver", IO);
    render(<SeamComparePhoto photo={photo} deferUltra />);
    const ultra = screen.getByAltText(`${photo.alt}, Ultra`);
    const sdr = screen.getByAltText(`${photo.alt}, Standard`);
    expect(sdr.getAttribute("src")).toBeTruthy();
    expect(ultra.getAttribute("src")).toBeFalsy();
    vi.unstubAllGlobals();
  });

  it("uses eager loading by default", () => {
    const { container } = render(<SeamComparePhoto photo={photo} />);
    const imgs = Array.from(container.querySelectorAll("img"));
    expect(imgs.length).toBeGreaterThan(0);
    for (const img of imgs) {
      expect(img).toHaveAttribute("loading", "eager");
    }
  });

  it("uses eager loading when priority is true", () => {
    render(<SeamComparePhoto photo={photo} priority />);
    const imgs = screen.getAllByRole("img");
    for (const img of imgs) {
      expect(img).toHaveAttribute("loading", "eager");
    }
  });

  it("uses lazy loading when lazy is true and priority is not set", () => {
    render(<SeamComparePhoto photo={photo} lazy />);
    const imgs = screen.getAllByRole("img");
    for (const img of imgs) {
      expect(img).toHaveAttribute("loading", "lazy");
    }
  });

  it("priority overrides lazy — a priority image is never lazy", () => {
    render(<SeamComparePhoto photo={photo} priority lazy />);
    const imgs = screen.getAllByRole("img");
    for (const img of imgs) {
      expect(img).toHaveAttribute("loading", "eager");
    }
  });

  it("applies custom sizes attribute", () => {
    render(<SeamComparePhoto photo={photo} sizes="33vw" />);
    const imgs = screen.getAllByRole("img");
    for (const img of imgs) {
      expect(img).toHaveAttribute("sizes", "33vw");
    }
  });

  it("both images share identical sizes and srcset width descriptors", () => {
    render(<SeamComparePhoto photo={photo} sizes="33vw" />);
    const sdr = screen.getByAltText(`${photo.alt}, Standard`);
    const ultra = screen.getByAltText(`${photo.alt}, Ultra`);
    expect(sdr).toHaveAttribute("sizes", "33vw");
    expect(ultra).toHaveAttribute("sizes", "33vw");
    // srcset width descriptors must be identical (same resolution candidates)
    const sdrSrcset = sdr.getAttribute("srcset") ?? "";
    const ultraSrcset = ultra.getAttribute("srcset") ?? "";
    const widths = (s: string) => s.match(/\d+w/g)?.sort() ?? [];
    expect(widths(ultraSrcset)).toEqual(widths(sdrSrcset));
  });

  it("SDR button sets seam to full SDR side", () => {
    render(<SeamComparePhoto photo={photo} />);
    const sdrBtn = screen.getByRole("button", { name: "Show Standard" });
    fireEvent.click(sdrBtn);
    expect(sdrBtn).toHaveAttribute("aria-pressed", "true");
  });

  it("Ultra button sets seam to full Ultra side", () => {
    render(<SeamComparePhoto photo={photo} />);
    const ultraBtn = screen.getByRole("button", { name: "Show Ultra" });
    fireEvent.click(ultraBtn);
    expect(ultraBtn).toHaveAttribute("aria-pressed", "true");
  });

  it("Middle button snaps seam to null (between sides)", () => {
    render(<SeamComparePhoto photo={photo} />);
    // First snap to SDR so seamSide is "sdr"
    fireEvent.click(screen.getByRole("button", { name: "Show Standard" }));
    // Then snap to middle — seamSide should become null
    const midBtn = screen.getByRole("button", { name: "Show Middle" });
    fireEvent.click(midBtn);
    expect(midBtn).toHaveAttribute("aria-pressed", "true");
  });

  it("images have draggable=false to prevent native drag interrupting pointer capture", () => {
    render(<SeamComparePhoto photo={photo} />);
    const imgs = screen.getAllByRole("img");
    for (const img of imgs) {
      expect(img).toHaveAttribute("draggable", "false");
    }
  });
});

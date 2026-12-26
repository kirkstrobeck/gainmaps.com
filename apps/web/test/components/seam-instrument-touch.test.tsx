import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { SeamInstrument } from "@/components/seam-instrument";

import { describeSeamTouch } from "../helpers/seam-touch";

describe("SeamInstrument touch and pen", () => {
  describeSeamTouch(() => {
    const { container } = render(<SeamInstrument sdr={<span>sdr</span>} ultra={<span>ultra</span>} />);
    return container.querySelector(".inst") as HTMLElement;
  });

  it("leaves a corner button tap to the snap alone", () => {
    const { container } = render(<SeamInstrument sdr={<span>sdr</span>} ultra={<span>ultra</span>} />);
    const root = container.querySelector(".inst") as HTMLElement;
    const corner = screen.getByRole("button", { name: "SDR: Show Standard" });
    fireEvent.pointerDown(corner, { pointerId: 1, pointerType: "touch", clientX: 10 });
    fireEvent.pointerUp(corner, { pointerId: 1, pointerType: "touch", clientX: 10 });
    fireEvent.click(corner);
    expect(root.style.getPropertyValue("--seam-x")).toBe("100.00%");
    expect(corner).toHaveAttribute("aria-pressed", "true");
  });
});

import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { GallerySeamController } from "@/components/gallery-seam-controller";

import { describeSeamTouch } from "../helpers/seam-touch";

function renderGallery(): HTMLElement {
  const { container } = render(
    <div data-gallery-seam style={{ "--seam-x": "50%" } as React.CSSProperties}>
      <button role="slider" aria-label="Comparison position" aria-valuenow="50" />
      <button data-seam-snap="100" aria-label="SDR: Show Standard" aria-pressed="false" />
      <button data-seam-snap="0" aria-label="Ultra: Show Ultra" aria-pressed="false" />
      <GallerySeamController />
    </div>,
  );
  return container.firstElementChild as HTMLElement;
}

describe("GallerySeamController touch and pen", () => {
  describeSeamTouch(renderGallery);

  it("leaves a corner button tap to the snap alone", () => {
    const inst = renderGallery();
    const corner = screen.getByRole("button", { name: "SDR: Show Standard" });
    fireEvent.pointerDown(corner, { pointerId: 1, pointerType: "touch", clientX: 10 });
    fireEvent.pointerUp(corner, { pointerId: 1, pointerType: "touch", clientX: 10 });
    fireEvent.click(corner);
    expect(inst.style.getPropertyValue("--seam-x")).toBe("100.00%");
    expect(corner).toHaveAttribute("aria-pressed", "true");
  });
});

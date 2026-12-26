import { fireEvent, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";

/** The touch and pen contract both comparison implementations share. */
export function describeSeamTouch(renderSeam: () => HTMLElement) {
  const setup = (pointerType: string) => {
    const root = renderSeam();
    vi.spyOn(root, "getBoundingClientRect").mockReturnValue({ left: 0, width: 400 } as DOMRect);
    root.setPointerCapture = () => {};
    const at = (clientX: number, clientY = 100, pointerId = 1) => ({ clientX, clientY, pointerId, pointerType });
    const seam = () => parseFloat(root.style.getPropertyValue("--seam-x") || "50");
    return { root, at, seam };
  };

  for (const pointerType of ["touch", "pen"]) {
    it(`${pointerType}: waits for a horizontal drag, then follows it`, () => {
      const { root, at, seam } = setup(pointerType);
      fireEvent.pointerDown(root, at(40));
      fireEvent.pointerMove(root, at(43));
      expect(seam()).toBe(50);
      fireEvent.pointerMove(root, at(80, 103));
      expect(seam()).toBe(20);
      fireEvent.pointerMove(root, at(120, 300));
      expect(seam()).toBe(30);
      fireEvent.pointerUp(root, at(200));
      fireEvent.pointerMove(root, at(360));
      expect(seam()).toBe(30);
    });

    it(`${pointerType}: moves to a tapped point on release`, () => {
      const { root, at, seam } = setup(pointerType);
      fireEvent.pointerDown(root, at(40));
      expect(seam()).toBe(50);
      fireEvent.pointerUp(root, at(42));
      expect(seam()).toBe(10.5);
    });
  }

  it("ignores a vertical movement, including its release", () => {
    const { root, at, seam } = setup("touch");
    fireEvent.pointerDown(root, at(40));
    fireEvent.pointerMove(root, at(44, 140));
    fireEvent.pointerMove(root, at(300, 140));
    fireEvent.pointerUp(root, at(40));
    expect(seam()).toBe(50);
  });

  it("does not treat a distant release as a tap", () => {
    const { root, at, seam } = setup("touch");
    fireEvent.pointerDown(root, at(40));
    fireEvent.pointerUp(root, at(40, 200));
    expect(seam()).toBe(50);
  });

  it("leaves the seam and pressed corner alone when the browser cancels to scroll", () => {
    const { root, at, seam } = setup("touch");
    const corner = screen.getByRole("button", { name: "SDR: Show Standard" });
    fireEvent.click(corner);
    fireEvent.pointerDown(root, at(40));
    fireEvent.pointerCancel(root, at(40, 110));
    fireEvent.pointerMove(root, at(300));
    fireEvent.pointerUp(root, at(40));
    expect(seam()).toBe(100);
    expect(corner).toHaveAttribute("aria-pressed", "true");
  });

  it("ignores a second pointer while one is active", () => {
    const { root, at, seam } = setup("touch");
    fireEvent.pointerDown(root, at(40));
    fireEvent.pointerDown(root, at(300, 100, 2));
    fireEvent.pointerMove(root, at(360, 100, 2));
    fireEvent.pointerCancel(root, at(360, 100, 2));
    fireEvent.pointerUp(root, at(360, 100, 2));
    expect(seam()).toBe(50);
    fireEvent.pointerUp(root, at(40));
    expect(seam()).toBe(10);
  });
}

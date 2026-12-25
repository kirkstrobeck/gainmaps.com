import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useRef } from "react";

import { HeroPhotoRotator } from "@/components/hero-photo-rotator";
import { ROTATION_MS, useRotationClock } from "@/components/use-rotation-clock";
import { PHOTOS } from "@/lib/photos/catalog";

vi.mock("@/lib/preload-photo", () => ({ preloadPhoto: () => Promise.resolve(true) }));

afterEach(() => vi.useRealTimers());

function Clock({ running, advance }: { running: boolean; advance: () => boolean }) {
  const fillRef = useRef<HTMLDivElement>(null);
  useRotationClock({ running, photo: "a", fillRef, advance });
  return <div ref={fillRef} data-testid="fill" />;
}

describe("hero rotation pause", () => {
  it("keeps the elapsed time across a pause", () => {
    vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame", "performance"] });
    const advance = vi.fn(() => true);
    const view = render(<Clock running advance={advance} />);
    act(() => vi.advanceTimersByTime(ROTATION_MS - 500));
    view.rerender(<Clock running={false} advance={advance} />);
    act(() => vi.advanceTimersByTime(ROTATION_MS * 2));
    expect(advance).not.toHaveBeenCalled();
    view.rerender(<Clock running advance={advance} />);
    act(() => vi.advanceTimersByTime(700));
    expect(advance).toHaveBeenCalledTimes(1);
  });

  it("holds at the end while the next photo is still loading", () => {
    vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame", "performance"] });
    const original = globalThis.IntersectionObserver;
    vi.stubGlobal("IntersectionObserver", undefined);
    render(<HeroPhotoRotator initialPhoto={PHOTOS[0]!} photos={PHOTOS.slice(0, 3)} />);
    act(() => vi.advanceTimersByTime(ROTATION_MS + 100));
    expect(screen.getByRole("img", { name: /, Ultra$/ })).toHaveAttribute("alt", `${PHOTOS[0]!.alt}, Ultra`);
    vi.stubGlobal("IntersectionObserver", original);
  });

  it("offers a pause button", () => {
    render(<HeroPhotoRotator initialPhoto={PHOTOS[0]!} photos={PHOTOS.slice(0, 3)} />);
    fireEvent.click(screen.getByRole("button", { name: "Pause rotation" }));
    expect(screen.getByRole("button", { name: "Play rotation" })).toBeInTheDocument();
    const region = screen.getByRole("slider").closest(".relative")!;
    fireEvent.pointerEnter(region);
    fireEvent.pointerLeave(region);
    fireEvent.focus(screen.getByRole("slider"));
    fireEvent.blur(screen.getByRole("slider"));
  });
});

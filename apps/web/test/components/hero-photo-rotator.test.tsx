import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { HeroPhotoRotator } from "@/components/hero-photo-rotator";
import { PHOTOS } from "@/lib/photos/catalog";
import {
  MockIntersectionObserver,
  MockImage,
  observerCallbackRef,
  imageCountRef,
  stubMotion,
} from "@/test/helpers/hero-photo-rotator-mocks";

vi.mock("@/components/seam-compare", () => ({
  // eslint-disable-next-line @next/next/no-img-element -- stands in for the raw gain map <img>
  SeamComparePhoto: ({ photo }: { photo: { slug: string } }) => <div data-testid="seam-photo">{photo.slug}<img alt="standard" src={`/${photo.slug}.jpg`} /></div>,
}));

vi.mock("@/components/photo-pair", () => ({
  PhotoCredit: ({ photo }: { photo: { photographer: string } }) => <div data-testid="photo-credit">{photo.photographer}</div>,
}));

describe("HeroPhotoRotator", () => {
  beforeEach(() => {
    imageCountRef.count = 0;
    imageCountRef.failing = [];
    observerCallbackRef.callback = null;
    vi.stubGlobal("IntersectionObserver", MockIntersectionObserver);
    vi.stubGlobal("Image", MockImage);
    vi.stubGlobal("requestAnimationFrame", vi.fn(() => 1));
    vi.stubGlobal("cancelAnimationFrame", vi.fn());
    stubMotion(false);
    // jsdom reports unfetched images as complete, which would read as a failure.
    vi.spyOn(HTMLImageElement.prototype, "complete", "get").mockReturnValue(false);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("renders a straight progress bar rather than a spinner-like ring", () => {
    render(<HeroPhotoRotator initialPhoto={PHOTOS[0]!} photos={PHOTOS.slice(0, 3)} />);
    const bar = screen.getByLabelText("Photo rotation progress");
    expect(bar).toHaveTextContent("");
    expect(bar.querySelector("svg")).toBeNull();
  });

  it("does not preload the next photo until the photo area enters the viewport", () => {
    render(<HeroPhotoRotator initialPhoto={PHOTOS[0]!} photos={PHOTOS.slice(0, 3)} />);
    expect(imageCountRef.count).toBe(0);

    act(() => {
      observerCallbackRef.callback?.([{ isIntersecting: true } as IntersectionObserverEntry]);
    });

    expect(imageCountRef.count).toBe(2);
  });

  it("does not rotate or preload when reduced motion is requested", () => {
    stubMotion(true);
    render(<HeroPhotoRotator initialPhoto={PHOTOS[0]!} photos={PHOTOS.slice(0, 3)} />);

    act(() => {
      observerCallbackRef.callback?.([{ isIntersecting: true } as IntersectionObserverEntry]);
    });

    expect(screen.queryByLabelText("Photo rotation progress")).toBeNull();
    expect(imageCountRef.count).toBe(0);
  });

  async function enterViewport() {
    await act(async () => {
      observerCallbackRef.callback?.([{ isIntersecting: true } as IntersectionObserverEntry]);
      for (let i = 0; i < 10; i += 1) await Promise.resolve();
    });
  }

  it("replaces a photo that failed before hydration", async () => {
    vi.spyOn(HTMLImageElement.prototype, "complete", "get").mockReturnValue(true);
    vi.spyOn(HTMLImageElement.prototype, "naturalWidth", "get").mockReturnValue(0);
    render(<HeroPhotoRotator initialPhoto={PHOTOS[0]!} photos={PHOTOS.slice(0, 3)} />);
    await enterViewport();
    expect(screen.getByTestId("seam-photo")).toHaveTextContent(PHOTOS[1]!.slug);
  });

  it("replaces a photo whose image errors, even under reduced motion", async () => {
    stubMotion(true);
    render(<HeroPhotoRotator initialPhoto={PHOTOS[0]!} photos={PHOTOS.slice(0, 3)} />);
    fireEvent.error(screen.getByRole("img", { name: "standard" }));
    await enterViewport();
    expect(screen.getByTestId("seam-photo")).toHaveTextContent(PHOTOS[1]!.slug);
  });

  it("skips a photo that fails to preload and moves to the next one", async () => {
    imageCountRef.failing = [PHOTOS[1]!.slug];
    render(<HeroPhotoRotator initialPhoto={PHOTOS[0]!} photos={PHOTOS.slice(0, 3)} />);
    await enterViewport();
    await enterViewport();
    expect(imageCountRef.count).toBe(4);
    expect(screen.getByLabelText("Photo rotation progress")).toBeInTheDocument();
  });

  it("stops rotation only when no other photo loads", async () => {
    imageCountRef.failing = [PHOTOS[1]!.slug, PHOTOS[2]!.slug];
    render(<HeroPhotoRotator initialPhoto={PHOTOS[0]!} photos={PHOTOS.slice(0, 3)} />);
    await enterViewport();
    await enterViewport();
    expect(screen.queryByLabelText("Photo rotation progress")).toBeNull();
    expect(screen.getByTestId("seam-photo")).toHaveTextContent(PHOTOS[0]!.slug);
  });

  it("falls back to the legacy addListener/removeListener API when addEventListener is unavailable", () => {
    const addListener = vi.fn();
    const removeListener = vi.fn();
    vi.stubGlobal("matchMedia", vi.fn(() => ({
      matches: false,
      addListener,
      removeListener,
    })));

    const { unmount } = render(<HeroPhotoRotator initialPhoto={PHOTOS[0]!} photos={PHOTOS.slice(0, 3)} />);
    expect(addListener).toHaveBeenCalledWith(expect.any(Function));
    unmount();
    expect(removeListener).toHaveBeenCalledWith(expect.any(Function));
  });

  it("advances progress via requestAnimationFrame ticks and rotates once the next photo is ready", async () => {
    let rafCb: FrameRequestCallback | null = null;
    vi.stubGlobal("requestAnimationFrame", vi.fn((cb: FrameRequestCallback) => {
      rafCb = cb;
      return 1;
    }));

    render(<HeroPhotoRotator initialPhoto={PHOTOS[0]!} photos={PHOTOS.slice(0, 3)} />);
    act(() => {
      observerCallbackRef.callback?.([{ isIntersecting: true } as IntersectionObserverEntry]);
    });

    await waitFor(() => expect(imageCountRef.count).toBe(2));
    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });
    act(() => { rafCb?.(1); });
    act(() => { rafCb?.(8001); });
    expect(screen.getByTestId("seam-photo")).toHaveTextContent(PHOTOS[1]!.slug);
  });
});

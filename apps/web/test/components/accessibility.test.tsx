import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { DisplayCheckModal } from "@/components/display-check-modal";
import { NavMobileMenu } from "@/components/nav-mobile-menu";
import { SeamInstrument } from "@/components/seam-instrument";
import { SkipLink, SkipTarget } from "@/components/skip-link";
import { handleDialogKey } from "@/lib/dialog-keys";
import { openDisplayCheck } from "@/lib/display-check-store";
import { readStored, writeStored } from "@/lib/safe-storage";
import { lockScroll } from "@/lib/scroll-lock";

afterEach(() => vi.restoreAllMocks());

describe("skip link and current page", () => {
  it("points at a focusable target", () => {
    render(<><SkipLink /><SkipTarget /></>);
    expect(screen.getByRole("link", { name: "Skip to content" })).toHaveAttribute("href", "#main-content");
    expect(document.getElementById("main-content")).toHaveAttribute("tabindex", "-1");
  });

  it("marks the current section in the mobile menu", () => {
    render(<NavMobileMenu pathname="/photos/a" mode="dark" onToggleMode={vi.fn()} onDisplayCheck={vi.fn()} onClose={vi.fn()} />);
    const current = document.querySelectorAll('[aria-current="page"]');
    expect(current).toHaveLength(1);
    expect(current[0]).toHaveAttribute("href", "/photos");
  });
});

describe("comparison slider", () => {
  it("has its own name and value text and supports paging keys", () => {
    render(<SeamInstrument label="A seal" sdr={null} ultra={null} />);
    const slider = screen.getByRole("slider", { name: "Comparison position: A seal" });
    const press = (key: string) => {
      fireEvent.keyDown(slider, { key });
      return slider.getAttribute("aria-valuetext");
    };
    expect(press("PageUp")).toBe("60% Standard, 40% Ultra");
    expect(press("PageDown")).toBe("50% Standard, 50% Ultra");
    expect(press("End")).toBe("100% Standard, 0% Ultra");
    expect(press("Home")).toBe("0% Standard, 100% Ultra");
    expect(press("Tab")).toBe("0% Standard, 100% Ultra");
  });
});

describe("dialog keys", () => {
  it("keeps Tab inside the dialog in both directions", () => {
    render(<><button type="button">outside</button><div data-testid="d"><button type="button">first</button><button type="button">last</button></div></>);
    const dialog = screen.getByTestId("d");
    const [outside, first, last] = screen.getAllByRole("button");
    const tab = (from: HTMLElement, shiftKey = false) => {
      from.focus();
      handleDialogKey(new KeyboardEvent("keydown", { key: "Tab", shiftKey }), dialog, vi.fn());
      return document.activeElement;
    };
    expect(tab(last!)).toBe(first);
    expect(tab(outside!)).toBe(first);
    expect(tab(first!, true)).toBe(last);
    expect(tab(outside!, true)).toBe(last);
    expect(tab(first!)).toBe(first);
    handleDialogKey(new KeyboardEvent("keydown", { key: "Tab" }), document.createElement("div"), vi.fn());
    handleDialogKey(new KeyboardEvent("keydown", { key: "a" }), dialog, vi.fn());
  });

  it("closes on Escape even when focus has left the dialog", () => {
    render(<DisplayCheckModal />);
    act(() => openDisplayCheck());
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    fireEvent.keyDown(document.body, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});

describe("blocked storage and scroll lock", () => {
  it("survives a storage that throws", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new Error("SecurityError"); });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("SecurityError"); });
    expect(readStored("key")).toBeNull();
    expect(() => writeStored("key", "1")).not.toThrow();
  });

  it("replaces the scrollbar width with padding while locked", () => {
    vi.spyOn(document.documentElement, "clientWidth", "get").mockReturnValue(window.innerWidth - 15);
    const unlock = lockScroll();
    expect(document.body.style.paddingRight).toBe("15px");
    unlock();
    expect(document.body.style.paddingRight).toBe("");
    vi.spyOn(document.documentElement, "clientWidth", "get").mockReturnValue(window.innerWidth);
    lockScroll()();
    expect(document.body.style.paddingRight).toBe("");
  });
});

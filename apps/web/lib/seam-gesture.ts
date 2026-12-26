/** Movement, in CSS pixels, before a touch or pen contact counts as more than a tap. */
const DRAG_THRESHOLD = 6;

type SeamPointer = Pick<PointerEvent, "pointerId" | "pointerType" | "clientX" | "clientY">;

type Gesture<T> = {
  surface: T;
  rect: DOMRect;
  pointer: number;
  x: number;
  y: number;
  state: "pending" | "dragging" | "scrolling";
};

export type SeamMove<T> = { surface: T; percent: number };

/**
 * Decides when a pointer positions a comparison seam. Mouse follows from pointerdown.
 * Touch and pen wait, because the same contact may be a scroll: they follow once the
 * movement is clearly horizontal, or position once on release if it was a tap.
 */
export function createSeamGesture<T extends Element>() {
  let active: Gesture<T> | null = null;

  const moveTo = ({ surface, rect }: Gesture<T>, clientX: number): SeamMove<T> => ({
    surface,
    percent: Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100)),
  });
  const owns = (event: SeamPointer) => active?.pointer === event.pointerId;
  const travelled = (gesture: Gesture<T>, event: SeamPointer) =>
    Math.hypot(event.clientX - gesture.x, event.clientY - gesture.y) >= DRAG_THRESHOLD;

  return {
    down(event: SeamPointer, surface: T): SeamMove<T> | null {
      if (active && !owns(event)) return null;
      const waits = event.pointerType === "touch" || event.pointerType === "pen";
      active = {
        surface,
        rect: surface.getBoundingClientRect(),
        pointer: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        state: waits ? "pending" : "dragging",
      };
      surface.setPointerCapture?.(event.pointerId);
      return waits ? null : moveTo(active, event.clientX);
    },
    move(event: SeamPointer): SeamMove<T> | null {
      if (!active || !owns(event)) return null;
      if (active.state === "pending" && travelled(active, event)) {
        const horizontal = Math.abs(event.clientX - active.x) > Math.abs(event.clientY - active.y);
        active.state = horizontal ? "dragging" : "scrolling";
      }
      return active.state === "dragging" ? moveTo(active, event.clientX) : null;
    },
    up(event: SeamPointer): SeamMove<T> | null {
      if (!active || !owns(event)) return null;
      const gesture = active;
      active = null;
      const tapped = gesture.state === "pending" && !travelled(gesture, event);
      return tapped ? moveTo(gesture, event.clientX) : null;
    },
    cancel(event: SeamPointer): void {
      if (owns(event)) active = null;
    },
  };
}

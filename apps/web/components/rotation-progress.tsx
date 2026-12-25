import type { Ref } from "react";

/**
 * Time until the next photo, as a straight bar along the top edge. A ring in a
 * corner reads as a loading spinner; a bar that fills left to right does not.
 */
export function RotationProgress({ fillRef }: { fillRef: Ref<HTMLDivElement> }) {
  return (
    <div
      role="img"
      aria-label="Photo rotation progress"
      className="pointer-events-none absolute inset-x-3 top-3 z-10 h-[3px] overflow-hidden rounded-full bg-black/45"
    >
      <div ref={fillRef} className="h-full origin-left bg-white/90" style={{ transform: "scaleX(0)" }} />
    </div>
  );
}

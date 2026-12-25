"use client";

import type { RefObject } from "react";
import { useEffect, useRef } from "react";

export const ROTATION_MS = 7000;

/** Fill the progress bar and advance. Pausing keeps the elapsed time. */
export function useRotationClock({ running, photo, fillRef, advance }: {
  running: boolean;
  photo: string;
  fillRef: RefObject<HTMLDivElement | null>;
  advance: () => boolean;
}) {
  const clock = useRef({ photo, elapsed: 0 });

  useEffect(() => {
    if (clock.current.photo !== photo) {
      clock.current = { photo, elapsed: 0 };
      fillRef.current?.style.setProperty("transform", "scaleX(0)");
    }
    if (!running) return;

    let frame = 0;
    let start: number | null = null;
    const tick = (now: number) => {
      start ??= now - clock.current.elapsed;
      clock.current.elapsed = now - start;
      const progress = Math.min(1, clock.current.elapsed / ROTATION_MS);
      fillRef.current?.style.setProperty("transform", `scaleX(${progress})`);
      if (progress >= 1 && advance()) return;
      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running, photo, fillRef, advance]);
}

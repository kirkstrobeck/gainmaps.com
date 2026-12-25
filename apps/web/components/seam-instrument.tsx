"use client";

import { useCallback, useRef, useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/icons";
import { SeamCornerButtons } from "@/components/seam-corner-buttons";
import { seamKeyTarget, seamValueText } from "@/lib/seam-slider";

export type InstrumentProps = {
  width?: number | string;
  height?: number | string;
  className?: string;
  sdrLayerClassName?: string;
  ultraLayerClassName?: string;
  showCorners?: boolean;
  /** What is being compared; each slider needs its own name. */
  label?: string;
  sdr: React.ReactNode;
  ultra: React.ReactNode;
};

export function SeamInstrument({ width, height, className, sdrLayerClassName, ultraLayerClassName, showCorners = true, label, sdr, ultra }: InstrumentProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<HTMLButtonElement>(null);
  const dragging = useRef(false);
  const posRef = useRef(50);
  const rectRef = useRef<DOMRect | null>(null);
  const [seamSide, setSeamSide] = useState<"sdr" | "ultra" | null>(null);

  const applyPos = useCallback((pct: number) => {
    const el = containerRef.current;
    const btn = handleRef.current;
    /* v8 ignore next */
    if (!el) return;
    posRef.current = pct;
    el.style.setProperty("--seam-x", `${pct.toFixed(2)}%`);
    btn?.setAttribute("aria-valuenow", String(Math.round(pct)));
    btn?.setAttribute("aria-valuetext", seamValueText(pct));
  }, []);

  const snapTo = useCallback((pct: number) => {
    const el = containerRef.current;
    /* v8 ignore next */
    if (!el) return;
    el.classList.add("inst--animating");
    applyPos(pct);
    setSeamSide(pct >= 100 ? "sdr" : pct <= 0 ? "ultra" : null);
    setTimeout(() => { el.classList.remove("inst--animating"); }, 350);
  }, [applyPos]);

  const onPointerDown = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    /* v8 ignore next */
    rectRef.current = containerRef.current?.getBoundingClientRect() ?? null;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragging.current = true;
    setSeamSide(null);
    /* v8 ignore next */
    if (rectRef.current) {
      applyPos(Math.max(0, Math.min(100, ((e.clientX - rectRef.current.left) / rectRef.current.width) * 100)));
    }
  }, [applyPos]);

  const onPointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging.current || !rectRef.current) return;
    applyPos(Math.max(0, Math.min(100, ((e.clientX - rectRef.current.left) / rectRef.current.width) * 100)));
  }, [applyPos]);

  const stopDrag = useCallback(() => { dragging.current = false; }, []);

  const onKeyDown = useCallback((e: React.KeyboardEvent<HTMLButtonElement>) => {
    const next = seamKeyTarget(e.key, posRef.current);
    if (next === null) return;
    e.preventDefault();
    setSeamSide(null);
    applyPos(next);
  }, [applyPos]);

  return (
    <div
      ref={containerRef}
      className={`inst${className ? ` ${className}` : ""}`}
      style={{ width, height }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={stopDrag}
      onPointerCancel={stopDrag}
    >
      <div className={`inst-layer${ultraLayerClassName ? ` ${ultraLayerClassName}` : ""}`}>{ultra}</div>
      <div className={`inst-layer inst-sdr${sdrLayerClassName ? ` ${sdrLayerClassName}` : ""}`}>{sdr}</div>
      <div className="inst-seam" aria-hidden />
      <button
        ref={handleRef}
        type="button"
        className="inst-handle"
        role="slider"
        aria-label={label ? `Comparison position: ${label}` : "Comparison position"}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={50}
        aria-valuetext={seamValueText(50)}
        onKeyDown={onKeyDown}
      >
        <ChevronLeftIcon size={10} color="rgba(244,241,236,0.8)" aria-hidden />
        <ChevronRightIcon size={10} color="rgba(244,241,236,0.8)" aria-hidden />
      </button>
      {showCorners ? <SeamCornerButtons seamSide={seamSide} snapTo={snapTo} /> : null}
    </div>
  );
}

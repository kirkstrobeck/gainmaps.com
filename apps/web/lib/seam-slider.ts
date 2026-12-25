const STEP = 2;
const PAGE_STEP = 10;
const KEY_DELTAS: Record<string, number> = {
  ArrowLeft: -STEP,
  ArrowDown: -STEP,
  ArrowRight: STEP,
  ArrowUp: STEP,
  PageDown: -PAGE_STEP,
  PageUp: PAGE_STEP,
  Home: -100,
  End: 100,
};

/** The seam position a key asks for, or null when the slider should ignore it. */
export function seamKeyTarget(key: string, position: number): number | null {
  const delta = KEY_DELTAS[key];
  if (delta === undefined) return null;
  return Math.max(0, Math.min(100, position + delta));
}

/** The position is how much of the left-hand, standard layer shows. */
export function seamValueText(position: number): string {
  const standard = Math.round(position);
  return `${standard}% Standard, ${100 - standard}% Ultra`;
}

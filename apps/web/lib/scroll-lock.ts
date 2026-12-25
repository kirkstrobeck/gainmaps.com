/**
 * Stop the page scrolling behind a dialog. The scrollbar's width moves to body
 * padding, so content stays put while a fixed backdrop reaches the window edge.
 */
export function lockScroll(): () => void {
  const scrollbar = Math.max(window.innerWidth - document.documentElement.clientWidth, 0);
  document.body.style.overflow = "hidden";
  if (scrollbar > 0) document.body.style.paddingRight = `${scrollbar}px`;
  return () => {
    document.body.style.overflow = "";
    document.body.style.paddingRight = "";
  };
}

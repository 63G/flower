export function pulseHaptic(pattern: number | number[] = 16) {
  if (typeof window === "undefined") return;
  window.navigator.vibrate?.(pattern);
}

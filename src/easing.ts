/**
 * Easing functions for distributing board sizes across levels
 * Based on http://gizma.com/easing/
 *
 * @param t current time (level number)
 * @param b start value
 * @param c change in value
 * @param d duration (total levels)
 */

export function easeOutQuad(t: number, b: number, c: number, d: number): number {
  t /= d;
  return -c * t * (t - 2) + b;
}

/**
 * Draws a rounded-rectangle subpath using universal Canvas2D primitives (`moveTo` + `arcTo`),
 * avoiding `ctx.roundRect()` which did not exist prior to Chromium 99 (many Xiaomi TV browsers
 * and Android TV WebViews run Chromium 74–98).
 */
export function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number | number[] = 0
): void {
  const rawR = Array.isArray(radius) ? radius[0] ?? 0 : radius;
  const r = Math.max(0, Math.min(rawR, Math.abs(w) / 2, Math.abs(h) / 2));
  const x2 = x + w;
  const y2 = y + h;
  ctx.moveTo(x + r, y);
  ctx.arcTo(x2, y, x2, y2, r);
  ctx.arcTo(x2, y2, x, y2, r);
  ctx.arcTo(x, y2, x, y, r);
  ctx.arcTo(x, y, x2, y, r);
  ctx.closePath();
}

/**
 * Polyfills `CanvasRenderingContext2D.prototype.roundRect` on older Android TV WebViews
 * as a belt-and-suspenders safeguard alongside `roundRectPath`.
 */
export function installCanvasCompat(): void {
  if (typeof window === 'undefined') return;
  const proto = window.CanvasRenderingContext2D?.prototype as
    | (CanvasRenderingContext2D & {
        roundRect?: (
          x: number,
          y: number,
          w: number,
          h: number,
          radii?: number | number[]
        ) => void;
      })
    | undefined;
  if (proto && typeof proto.roundRect !== 'function') {
    proto.roundRect = function (
      this: CanvasRenderingContext2D,
      x: number,
      y: number,
      w: number,
      h: number,
      radii: number | number[] = 0
    ): void {
      roundRectPath(this, x, y, w, h, radii);
    };
  }
}

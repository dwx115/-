import type { ZombieType } from '../types';

const ZOMBIE_TYPES: ZombieType[] = [
  'normal',
  'conehead',
  'buckethead',
  'newspaper',
  'polevaulter',
  'screendoor',
  'football',
  'boss',
];

const spriteCache = new Map<ZombieType, HTMLImageElement>();
let preloadStarted = false;
let tintCanvas: HTMLCanvasElement | null = null;

export function preloadZombieSprites(): void {
  if (preloadStarted || typeof window === 'undefined') return;
  preloadStarted = true;
  for (const type of ZOMBIE_TYPES) {
    const img = new Image();
    let retried = false;
    img.onerror = () => {
      if (!retried) {
        retried = true;
        img.src = `./sprites/zombies/${type}.png?r=1`;
      }
    };
    img.src = `./sprites/zombies/${type}.png`;
    spriteCache.set(type, img);
  }
}

export function getZombieSprite(type: ZombieType): HTMLImageElement | null {
  if (!preloadStarted) {
    preloadZombieSprites();
  }
  const img = spriteCache.get(type);
  if (!img || !img.complete || img.naturalWidth <= 0 || img.naturalHeight <= 0) {
    return null;
  }
  return img;
}

export function drawTintedSprite(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
  tintColor: string | null
): void {
  if (!tintColor) {
    ctx.drawImage(img, dx, dy, dw, dh);
    return;
  }

  try {
    const w = Math.max(1, Math.ceil(dw));
    const h = Math.max(1, Math.ceil(dh));
    if (!tintCanvas) {
      tintCanvas = document.createElement('canvas');
    }
    if (tintCanvas.width < w || tintCanvas.height < h) {
      tintCanvas.width = Math.max(tintCanvas.width, w);
      tintCanvas.height = Math.max(tintCanvas.height, h);
    }

    const tCtx = tintCanvas.getContext('2d');
    if (!tCtx) {
      ctx.drawImage(img, dx, dy, dw, dh);
      return;
    }

    tCtx.clearRect(0, 0, w, h);
    tCtx.globalCompositeOperation = 'source-over';
    tCtx.drawImage(img, 0, 0, w, h);
    tCtx.globalCompositeOperation = 'source-atop';
    tCtx.fillStyle = tintColor;
    tCtx.fillRect(0, 0, w, h);
    tCtx.globalCompositeOperation = 'source-over';

    ctx.drawImage(tintCanvas, 0, 0, w, h, dx, dy, dw, dh);
  } catch {
    ctx.drawImage(img, dx, dy, dw, dh);
  }
}

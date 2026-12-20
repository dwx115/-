import type { LevelTheme, PlantType } from '../types';

const PLANT_TYPES: PlantType[] = [
  'sunflower',
  'peashooter',
  'wallnut',
  'snowpea',
  'repeater',
  'cherrybomb',
  'jalapeno',
];

type MapKey = 'day' | 'sunset' | 'night';

const plantCache = new Map<PlantType, HTMLImageElement>();
const mapCache = new Map<MapKey, HTMLImageElement>();
let mowerImg: HTMLImageElement | null = null;
let preloadStarted = false;

export function preloadPlantAndMapAssets(): void {
  if (preloadStarted || typeof window === 'undefined') return;
  preloadStarted = true;

  for (const type of PLANT_TYPES) {
    const img = new Image();
    img.decoding = 'async';
    img.src = `./sprites/plants/${type}.png`;
    plantCache.set(type, img);
  }

  mowerImg = new Image();
  mowerImg.decoding = 'async';
  mowerImg.src = './sprites/plants/mower.png';

  for (const key of ['day', 'sunset', 'night'] as MapKey[]) {
    const img = new Image();
    img.decoding = 'async';
    img.src = `./sprites/maps/${key}.jpg`;
    mapCache.set(key, img);
  }
}

export function getPlantSprite(type: PlantType): HTMLImageElement | null {
  if (!preloadStarted) {
    preloadPlantAndMapAssets();
  }
  const img = plantCache.get(type);
  if (!img || !img.complete || img.naturalWidth <= 0 || img.naturalHeight <= 0) {
    return null;
  }
  return img;
}

export function getMowerSprite(): HTMLImageElement | null {
  if (!preloadStarted) {
    preloadPlantAndMapAssets();
  }
  if (!mowerImg || !mowerImg.complete || mowerImg.naturalWidth <= 0 || mowerImg.naturalHeight <= 0) {
    return null;
  }
  return mowerImg;
}

export function getMapImage(theme: LevelTheme): HTMLImageElement | null {
  if (!preloadStarted) {
    preloadPlantAndMapAssets();
  }
  const key: MapKey =
    theme === 'sunset' ? 'sunset' : theme === 'night' || theme === 'boss' ? 'night' : 'day';
  const img = mapCache.get(key);
  if (!img || !img.complete || img.naturalWidth <= 0 || img.naturalHeight <= 0) {
    return null;
  }
  return img;
}

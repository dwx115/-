import { PLANT_CATALOG } from '../data/levels';
import type { LevelTheme, PlantType } from '../types';
import {
  CANVAS_H,
  CANVAS_W,
  CELL_H,
  CELL_W,
  GRID_COLS,
  GRID_ROWS,
  LAWN_BOTTOM,
  LAWN_LEFT,
  LAWN_RIGHT,
  LAWN_TOP,
  type PlantEntity,
  type PvzGameEngine,
} from './engine';
import { roundRectPath } from './canvasCompat';
import { drawDebrisEntity, drawMonsterEntity } from './monsterRenderer';
import { getMapImage, getMowerSprite, getPlantSprite } from './plantAndMapAssets';

const THEME_PALETTES: Record<
  LevelTheme,
  {
    skyTop: string;
    skyBottom: string;
    grassLight: string;
    grassDark: string;
    porch: string;
    road: string;
    isNight?: boolean;
  }
> = {
  day: {
    skyTop: '#56B8F5',
    skyBottom: '#BCE9FF',
    grassLight: '#6AC447',
    grassDark: '#57AC37',
    porch: '#D8B37C',
    road: '#948B7D',
  },
  afternoon: {
    skyTop: '#4A9EE8',
    skyBottom: '#FCE5A2',
    grassLight: '#73C344',
    grassDark: '#5EA835',
    porch: '#CFA770',
    road: '#988B79',
  },
  sunset: {
    skyTop: '#6A4C93',
    skyBottom: '#FF9A62',
    grassLight: '#63A845',
    grassDark: '#4F9135',
    porch: '#B88D5E',
    road: '#7E726B',
  },
  night: {
    skyTop: '#101D3D',
    skyBottom: '#233B6E',
    grassLight: '#336C46',
    grassDark: '#275939',
    porch: '#6E5A47',
    road: '#4A4E5D',
    isNight: true,
  },
  boss: {
    skyTop: '#24143D',
    skyBottom: '#6D2E46',
    grassLight: '#3B6F46',
    grassDark: '#2E5C39',
    porch: '#755B4A',
    road: '#4F4652',
    isNight: true,
  },
};

export function renderPvzCanvas(ctx: CanvasRenderingContext2D, engine: PvzGameEngine): void {
  const palette = THEME_PALETTES[engine.level.theme];
  const t = engine.time;
  const mapImg = getMapImage(engine.level.theme);

  if (mapImg) {
    // HD hand-painted garden battlefield backdrop
    ctx.drawImage(mapImg, 0, 0, CANVAS_W, CANVAS_H);

    if (engine.level.theme === 'afternoon') {
      ctx.fillStyle = 'rgba(255, 198, 82, 0.08)';
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    } else if (engine.level.theme === 'boss') {
      ctx.fillStyle = 'rgba(72, 18, 98, 0.2)';
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    }

    // Crisp semi-transparent 5x9 mowed-grass tactical grid aligned over the painted lawn
    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        const x = LAWN_LEFT + c * CELL_W;
        const y = LAWN_TOP + r * CELL_H;
        ctx.fillStyle =
          (r + c) % 2 === 0 ? 'rgba(255, 255, 215, 0.07)' : 'rgba(8, 36, 12, 0.10)';
        ctx.fillRect(x, y, CELL_W, CELL_H);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
        ctx.lineWidth = 1.2;
        ctx.strokeRect(x, y, CELL_W, CELL_H);
      }
    }
    ctx.strokeStyle = 'rgba(255, 240, 180, 0.26)';
    ctx.lineWidth = 3;
    ctx.strokeRect(LAWN_LEFT, LAWN_TOP, LAWN_RIGHT - LAWN_LEFT, LAWN_BOTTOM - LAWN_TOP);
  } else {
    // 1. Sky backdrop (fallback while map image finishes loading)
    const skyGrad = ctx.createLinearGradient(0, 0, 0, LAWN_TOP + 20);
    skyGrad.addColorStop(0, palette.skyTop);
    skyGrad.addColorStop(1, palette.skyBottom);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    if (palette.isNight) {
      drawNightBackdrop(ctx, t);
    } else {
      drawClouds(ctx, t);
    }

    // 2. Left house porch & picket fence
    ctx.fillStyle = palette.porch;
    ctx.fillRect(0, LAWN_TOP - 28, LAWN_LEFT, LAWN_BOTTOM - LAWN_TOP + 140);
    ctx.fillStyle = '#53351F';
    ctx.fillRect(0, LAWN_TOP - 28, 86, LAWN_BOTTOM - LAWN_TOP + 140);

    ctx.fillStyle = palette.isNight ? '#FFD870' : '#A9DCFF';
    for (let r = 0; r < 3; r++) {
      ctx.fillRect(22, LAWN_TOP + 60 + r * 220, 44, 70);
    }

    ctx.fillStyle = palette.isNight ? '#A8B1BE' : '#F4EEDC';
    for (let y = LAWN_TOP - 22; y <= LAWN_BOTTOM; y += 38) {
      ctx.fillRect(LAWN_LEFT - 20, y, 16, 26);
    }

    // 3. Right stone road
    ctx.fillStyle = palette.road;
    ctx.fillRect(LAWN_RIGHT, LAWN_TOP - 28, CANVAS_W - LAWN_RIGHT, LAWN_BOTTOM - LAWN_TOP + 140);
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    for (let r = 0; r < GRID_ROWS; r++) {
      ctx.fillRect(LAWN_RIGHT + 14, LAWN_TOP + r * CELL_H + 14, CANVAS_W - LAWN_RIGHT - 28, 6);
    }

    ctx.fillStyle = palette.isNight ? '#1D3326' : '#3C6E2A';
    ctx.fillRect(LAWN_LEFT, LAWN_BOTTOM, LAWN_RIGHT - LAWN_LEFT, CANVAS_H - LAWN_BOTTOM);

    // 4. 5x9 Checkered Grass Grid
    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        const x = LAWN_LEFT + c * CELL_W;
        const y = LAWN_TOP + r * CELL_H;
        ctx.fillStyle = (r + c) % 2 === 0 ? palette.grassLight : palette.grassDark;
        ctx.fillRect(x, y, CELL_W, CELL_H);
        ctx.strokeStyle = 'rgba(255,255,255,0.08)';
        ctx.lineWidth = 1;
        ctx.strokeRect(x, y, CELL_W, CELL_H);
      }
    }
  }

  drawAmbientMapEffects(ctx, engine.level.theme, t);

  // 5. TV Cursor Highlight + Ghost Plant Preview
  if (engine.focusZone === 'lawn' && engine.status !== 'victory' && engine.status !== 'defeat') {
    const cx = LAWN_LEFT + engine.cursorCol * CELL_W;
    const cy = LAWN_TOP + engine.cursorRow * CELL_H;
    const pulse = 0.5 + 0.5 * Math.sin(t * 7);

    const occupied = engine.plants.some(
      (p) => p.row === engine.cursorRow && p.col === engine.cursorCol
    );

    if (!occupied && !engine.shovelMode) {
      ctx.save();
      ctx.globalAlpha = 0.42;
      drawPlantSprite(ctx, engine.selectedPlant, cx + CELL_W / 2, cy + CELL_H * 0.56, t, 0, 0, false);
      ctx.restore();
    }

    ctx.save();
    ctx.fillStyle = engine.shovelMode
      ? `rgba(255, 86, 68, ${0.18 + pulse * 0.12})`
      : `rgba(255, 224, 71, ${0.16 + pulse * 0.12})`;
    ctx.fillRect(cx + 3, cy + 3, CELL_W - 6, CELL_H - 6);

    ctx.strokeStyle = engine.shovelMode ? '#FF5947' : '#FFE047';
    ctx.lineWidth = 5 + pulse * 2;
    ctx.shadowColor = engine.shovelMode ? '#FF5947' : '#FFE047';
    ctx.shadowBlur = 14;
    ctx.strokeRect(cx + 4, cy + 4, CELL_W - 8, CELL_H - 8);
    ctx.restore();
  }

  // 6. Lawn Mowers
  for (const m of engine.mowers) {
    if (m.state === 'spent') continue;
    drawMower(ctx, m.x, m.y, m.state === 'active', t);
  }

  // 7. Plants (row by row for clean depth)
  for (const p of engine.plants) {
    drawPlantEntity(ctx, p, t);
  }

  // 8. Flame rows (Jalapeno)
  for (const fr of engine.flameRows) {
    const alpha = Math.max(0, fr.timer / fr.maxTimer);
    const fy = LAWN_TOP + fr.row * CELL_H;
    ctx.save();
    ctx.globalAlpha = alpha * 0.9;
    const fGrad = ctx.createLinearGradient(LAWN_LEFT, fy, LAWN_RIGHT, fy + CELL_H);
    fGrad.addColorStop(0, '#FF4D1C');
    fGrad.addColorStop(0.5, '#FFB830');
    fGrad.addColorStop(1, '#FF3B1F');
    ctx.fillStyle = fGrad;
    ctx.fillRect(LAWN_LEFT, fy + 16, LAWN_RIGHT - LAWN_LEFT, CELL_H - 32);
    ctx.restore();
  }

  // 9. Monsters (sorted slightly by row/y)
  const sortedZombies = [...engine.zombies].sort((a, b) => a.row - b.row || a.x - b.x);
  for (const z of sortedZombies) {
    drawMonsterEntity(ctx, z, engine.monsterTheme, t);
  }

  // 10. Projectiles
  for (const proj of engine.projectiles) {
    ctx.save();
    ctx.beginPath();
    const radius = proj.isMega ? 15 : 11;
    ctx.arc(proj.x, proj.y, radius, 0, Math.PI * 2);
    ctx.fillStyle = proj.isIce ? '#7EE8FF' : proj.isMega ? '#FFE047' : '#7BFF4F';
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = proj.isIce ? '#1888B5' : proj.isMega ? '#D48700' : '#257019';
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(proj.x - 3, proj.y - 3, radius * 0.35, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.restore();
  }

  // 11. Floating Suns
  for (const s of engine.suns) {
    drawSunSprite(ctx, s.x, s.y, t, s.collecting);
  }

  // 12. Knowledge Lightning Bolts
  for (const lb of engine.lightningBolts) {
    const alpha = Math.max(0, lb.timer / lb.maxTimer);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = '#FFF176';
    ctx.lineWidth = 10;
    ctx.shadowColor = '#FFE047';
    ctx.shadowBlur = 24;
    ctx.beginPath();
    ctx.moveTo(lb.x - 35, 40);
    ctx.lineTo(lb.x + 25, lb.y * 0.42);
    ctx.lineTo(lb.x - 18, lb.y * 0.68);
    ctx.lineTo(lb.x, lb.y);
    ctx.stroke();
    ctx.restore();
  }

  // 13. Particles & Flying Debris
  for (const pt of engine.particles) {
    ctx.save();
    ctx.globalAlpha = pt.alpha;
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  for (const d of engine.debris) {
    drawDebrisEntity(ctx, d);
  }

  // 14. Floating Text
  for (const ft of engine.floatingTexts) {
    const alpha = Math.min(1, (ft.life / ft.maxLife) * 1.4);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = `900 ${Math.round(30 * ft.scale)}px "Microsoft YaHei", "PingFang SC", sans-serif`;
    ctx.textAlign = 'center';
    ctx.lineWidth = 6;
    ctx.strokeStyle = 'rgba(18, 28, 16, 0.85)';
    ctx.strokeText(ft.text, ft.x, ft.y);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, ft.x, ft.y);
    ctx.restore();
  }

  // 15. Classic PvZ Center Banner
  if (engine.bannerTimer > 0 && engine.bannerText) {
    const fade = Math.min(1, engine.bannerTimer * 2);
    ctx.save();
    ctx.globalAlpha = fade;
    ctx.fillStyle = 'rgba(20, 26, 18, 0.72)';
    ctx.fillRect(0, CANVAS_H * 0.46, CANVAS_W, 110);
    ctx.font = '900 50px "Microsoft YaHei", "PingFang SC", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 8;
    ctx.strokeStyle = '#1E1106';
    ctx.strokeText(engine.bannerText, CANVAS_W / 2, CANVAS_H * 0.46 + 55);
    ctx.fillStyle = engine.bannerAccent;
    ctx.fillText(engine.bannerText, CANVAS_W / 2, CANVAS_H * 0.46 + 55);
    ctx.restore();
  }
}

function drawClouds(ctx: CanvasRenderingContext2D, t: number): void {
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  const positions = [240, 720, 1240, 1680];
  positions.forEach((baseX, idx) => {
    const x = ((baseX + t * (12 + idx * 3)) % (CANVAS_W + 260)) - 130;
    const y = 78 + (idx % 2) * 38;
    ctx.beginPath();
    ctx.arc(x, y, 36, 0, Math.PI * 2);
    ctx.arc(x + 34, y - 10, 44, 0, Math.PI * 2);
    ctx.arc(x + 74, y, 34, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
}

function drawNightBackdrop(ctx: CanvasRenderingContext2D, t: number): void {
  ctx.save();
  // Moon
  ctx.fillStyle = '#FFF5C0';
  ctx.shadowColor = '#FFF5C0';
  ctx.shadowBlur = 24;
  ctx.beginPath();
  ctx.arc(1710, 110, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  // Stars & fireflies
  for (let i = 0; i < 24; i++) {
    const sx = (i * 197 + 83) % CANVAS_W;
    const sy = (i * 71 + 25) % 190;
    const tw = 0.45 + 0.55 * Math.sin(t * 2.5 + i);
    ctx.fillStyle = `rgba(255, 250, 210, ${tw})`;
    ctx.beginPath();
    ctx.arc(sx, sy, 2.5 + (i % 2), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawAmbientMapEffects(ctx: CanvasRenderingContext2D, theme: LevelTheme, t: number): void {
  ctx.save();
  if (theme === 'night' || theme === 'boss') {
    for (let i = 0; i < 16; i++) {
      const fx = ((i * 233 + 180 + Math.sin(t * 0.7 + i) * 40) % (CANVAS_W - 200)) + 100;
      const fy = LAWN_TOP + ((i * 119 + Math.cos(t * 0.9 + i * 1.3) * 28) % (LAWN_BOTTOM - LAWN_TOP));
      const glow = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(t * 3 + i * 2));
      ctx.fillStyle =
        theme === 'boss' ? `rgba(244, 114, 182, ${glow})` : `rgba(253, 224, 71, ${glow})`;
      ctx.beginPath();
      ctx.arc(fx, fy, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    for (let i = 0; i < 12; i++) {
      const px = ((i * 260 + t * (16 + (i % 3) * 6)) % (CANVAS_W + 120)) - 60;
      const py = LAWN_TOP + 30 + ((i * 87 + Math.sin(t * 1.4 + i) * 18) % (LAWN_BOTTOM - LAWN_TOP - 60));
      ctx.fillStyle =
        theme === 'sunset' ? 'rgba(251, 146, 60, 0.38)' : 'rgba(255, 250, 210, 0.32)';
      ctx.beginPath();
      ctx.ellipse(px, py, 5, 3, t + i, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawMower(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  active: boolean,
  t: number
): void {
  ctx.save();
  const bounce = active ? Math.sin(t * 36) * 3 : 0;
  ctx.translate(x, y + bounce);

  // Shadow
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 34, 34, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  const img = getMowerSprite();
  if (img) {
    if (active) {
      ctx.fillStyle = 'rgba(226, 232, 240, 0.55)';
      ctx.beginPath();
      ctx.arc(-44, -6 + Math.sin(t * 25) * 4, 10, 0, Math.PI * 2);
      ctx.arc(-58, -14 + Math.cos(t * 20) * 5, 13, 0, Math.PI * 2);
      ctx.fill();
    }
    const targetH = 88;
    const targetW = targetH * (img.naturalWidth / img.naturalHeight);
    ctx.drawImage(img, -targetW / 2, 40 - targetH, targetW, targetH);
    ctx.restore();
    return;
  }

  // Handle
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-16, -2);
  ctx.lineTo(-34, -34);
  ctx.lineTo(-22, -38);
  ctx.stroke();

  // Body
  ctx.fillStyle = '#DC2626';
  ctx.beginPath();
  roundRectPath(ctx, -28, -8, 56, 32, 10);
  ctx.fill();
  ctx.strokeStyle = '#7F1D1D';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Engine cap
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(-10, -18, 24, 12);

  // Wheels
  for (const wx of [-18, 18]) {
    ctx.fillStyle = '#1E293B';
    ctx.beginPath();
    ctx.arc(wx, 24, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#94A3B8';
    ctx.beginPath();
    ctx.arc(wx, 24, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawPlantEntity(ctx: CanvasRenderingContext2D, p: PlantEntity, t: number): void {
  if (p.ultGlowTimer > 0) {
    ctx.save();
    ctx.strokeStyle = '#6FF0FF';
    ctx.lineWidth = 6;
    ctx.shadowColor = '#6FF0FF';
    ctx.shadowBlur = 18;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + 12, 48, 22, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  drawPlantSprite(ctx, p.type, p.x, p.y, p.animPhase, p.recoil, p.armorHp, p.hp < p.maxHp * 0.45, p.fuseTimer);

  // HP bar if damaged or armored
  if (p.type !== 'cherrybomb' && p.type !== 'jalapeno' && (p.hp < p.maxHp || p.armorHp > 0)) {
    const bw = 74;
    const bx = p.x - bw / 2;
    const by = p.y - 62;
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(bx, by, bw, 8);
    ctx.fillStyle = '#4ADE80';
    ctx.fillRect(bx, by, bw * Math.max(0, p.hp / p.maxHp), 8);
    if (p.armorHp > 0) {
      ctx.fillStyle = '#93C5FD';
      ctx.fillRect(bx, by - 6, bw * Math.min(1, p.armorHp / 1600), 5);
    }
  }
  void t;
}

export function drawPlantSprite(
  ctx: CanvasRenderingContext2D,
  type: PlantType,
  x: number,
  y: number,
  phase: number,
  recoil: number,
  armorHp: number,
  isDamaged: boolean,
  fuseTimer = 0
): void {
  ctx.save();
  const bob = Math.sin(phase) * 3;
  ctx.translate(x, y);

  // Shadow
  ctx.fillStyle = 'rgba(0,0,0,0.24)';
  ctx.beginPath();
  ctx.ellipse(0, 38, 36, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  const img = getPlantSprite(type);
  if (img) {
    const targetH = type === 'wallnut' ? 102 : type === 'jalapeno' ? 116 : 112;
    const targetW = targetH * (img.naturalWidth / img.naturalHeight);
    const sway = Math.sin(phase) * 0.042;
    const squash = Math.sin(phase * 2) * 0.026;
    const recoilX = -recoil * 9;
    const swell =
      type === 'cherrybomb'
        ? 1 + Math.max(0, 0.65 - fuseTimer) * 0.45
        : type === 'jalapeno'
        ? 1 + Math.max(0, 0.5 - fuseTimer) * 0.42
        : 1;

    ctx.save();
    ctx.translate(recoilX, 38);
    ctx.rotate(sway);
    ctx.scale((1 + squash + recoil * 0.06) * swell, (1 - squash - recoil * 0.05) * swell);
    ctx.translate(0, -38);

    ctx.drawImage(img, -targetW / 2, 40 - targetH, targetW, targetH);

    // Wall-nut Plant Food steel helmet overlay
    if (type === 'wallnut' && armorHp > 0) {
      ctx.fillStyle = 'rgba(203, 213, 225, 0.78)';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(0, -24, 36, Math.PI * 1.05, -0.05);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Cute comic bandage badge when damaged
    if (isDamaged) {
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#EF4444';
      ctx.lineWidth = 2;
      ctx.beginPath();
      roundRectPath(ctx, -10, -4, 20, 10, 3);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#EF4444';
      ctx.fillRect(-2, -3, 4, 8);
      ctx.fillRect(-4, -1, 8, 4);
    }

    ctx.restore();
    ctx.restore();
    return;
  }

  const item = PLANT_CATALOG[type];

  if (type === 'sunflower') {
    // Stem & leaves
    ctx.strokeStyle = '#3B9B2D';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(0, 34);
    ctx.quadraticCurveTo(6, 10, 0, -14 + bob);
    ctx.stroke();

    ctx.fillStyle = '#43B834';
    ctx.beginPath();
    ctx.ellipse(-18, 28, 18, 8, -0.3, 0, Math.PI * 2);
    ctx.ellipse(18, 28, 18, 8, 0.3, 0, Math.PI * 2);
    ctx.fill();

    // Petals
    ctx.save();
    ctx.translate(0, -18 + bob);
    ctx.fillStyle = '#FFC819';
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + Math.sin(phase * 0.4) * 0.06;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * 28, Math.sin(a) * 28, 13, 8, a, 0, Math.PI * 2);
      ctx.fill();
    }
    // Face
    ctx.fillStyle = '#8A4E16';
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1E140B';
    ctx.beginPath();
    ctx.arc(-8, -4, 3.2, 0, Math.PI * 2);
    ctx.arc(8, -4, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#1E140B';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 2, 9, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
    ctx.restore();
  } else if (type === 'peashooter' || type === 'snowpea' || type === 'repeater') {
    const headColor = item.color;
    const lightColor = item.accentColor;

    // Stem & leaves
    ctx.strokeStyle = '#2F8F2A';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(0, 34);
    ctx.quadraticCurveTo(-8, 12, -4, -12 + bob);
    ctx.stroke();

    ctx.fillStyle = '#47BA3A';
    ctx.beginPath();
    ctx.ellipse(-18, 30, 20, 9, -0.25, 0, Math.PI * 2);
    ctx.ellipse(16, 30, 20, 9, 0.25, 0, Math.PI * 2);
    ctx.fill();

    // Head
    const rx = -recoil * 7;
    ctx.save();
    ctx.translate(rx, -18 + bob);

    // Back leaf / snow spikes
    if (type === 'snowpea') {
      ctx.fillStyle = '#D1F6FF';
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(-18, -14 + i * 10);
        ctx.lineTo(-34, -18 + i * 12);
        ctx.lineTo(-20, -4 + i * 10);
        ctx.fill();
      }
    } else if (type === 'repeater') {
      ctx.fillStyle = '#247A2D';
      ctx.beginPath();
      ctx.ellipse(-26, -8, 14, 7, -0.5, 0, Math.PI * 2);
      ctx.ellipse(-24, 6, 14, 7, 0.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Snout
    ctx.fillStyle = headColor;
    ctx.beginPath();
    roundRectPath(ctx, 10, -10, 28, 22, 6);
    ctx.fill();
    ctx.fillStyle = '#14381A';
    ctx.beginPath();
    ctx.ellipse(36, 1, 5, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    // Sphere head
    ctx.fillStyle = headColor;
    ctx.beginPath();
    ctx.arc(0, 0, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = lightColor;
    ctx.beginPath();
    ctx.arc(-6, -9, 9, 0, Math.PI * 2);
    ctx.fill();

    // Eye
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(7, -6, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#111827';
    ctx.beginPath();
    ctx.arc(9, -6, 3.5, 0, Math.PI * 2);
    ctx.fill();

    if (type === 'repeater') {
      ctx.strokeStyle = '#111827';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(1, -14);
      ctx.lineTo(14, -10);
      ctx.stroke();
    }
    ctx.restore();
  } else if (type === 'wallnut') {
    ctx.save();
    ctx.translate(0, bob * 0.5);
    ctx.fillStyle = '#B27A46';
    ctx.beginPath();
    ctx.ellipse(0, 4, 30, 36, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#754B23';
    ctx.lineWidth = 3.5;
    ctx.stroke();

    // Eyes
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(-10, -4, 6.5, 0, Math.PI * 2);
    ctx.arc(10, -4, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1F2937';
    ctx.beginPath();
    ctx.arc(-9, -4, 3.2, 0, Math.PI * 2);
    ctx.arc(11, -4, 3.2, 0, Math.PI * 2);
    ctx.fill();

    // Expression
    ctx.strokeStyle = '#4B2E12';
    ctx.lineWidth = 3;
    ctx.beginPath();
    if (isDamaged) {
      ctx.arc(0, 18, 9, 1.15 * Math.PI, 1.85 * Math.PI);
    } else {
      ctx.arc(0, 10, 10, 0.15 * Math.PI, 0.85 * Math.PI);
    }
    ctx.stroke();

    // Super armor helmet
    if (armorHp > 0) {
      ctx.fillStyle = 'rgba(203, 213, 225, 0.85)';
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, -10, 30, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  } else if (type === 'cherrybomb') {
    const swell = 1 + Math.max(0, 0.65 - fuseTimer) * 0.5;
    ctx.save();
    ctx.scale(swell, swell);
    ctx.strokeStyle = '#3B8A2A';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-16, 4);
    ctx.quadraticCurveTo(0, -34, 16, 4);
    ctx.stroke();

    for (const ox of [-18, 18]) {
      ctx.fillStyle = '#E11D48';
      ctx.beginPath();
      ctx.arc(ox, 12, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#881337';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      // Angry eyes
      ctx.fillStyle = '#111827';
      ctx.beginPath();
      ctx.arc(ox - 5, 11, 2.5, 0, Math.PI * 2);
      ctx.arc(ox + 5, 11, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  } else if (type === 'jalapeno') {
    const swell = 1 + Math.max(0, 0.5 - fuseTimer) * 0.45;
    ctx.save();
    ctx.scale(swell, swell);
    ctx.fillStyle = '#EA4318';
    ctx.beginPath();
    ctx.ellipse(0, 6, 17, 32, 0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#9A1F0A';
    ctx.lineWidth = 3;
    ctx.stroke();
    // Stem
    ctx.strokeStyle = '#2E8B28';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(2, -24);
    ctx.lineTo(10, -36);
    ctx.stroke();
    // Eyes
    ctx.fillStyle = '#FFE047';
    ctx.beginPath();
    ctx.arc(-5, -2, 3.2, 0, Math.PI * 2);
    ctx.arc(7, -2, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}

function drawSunSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  t: number,
  collecting: boolean
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(t * 1.1);
  const pulse = collecting ? 0.85 : 1 + Math.sin(t * 5) * 0.06;
  ctx.scale(pulse, pulse);

  ctx.shadowColor = '#FFE047';
  ctx.shadowBlur = 18;
  ctx.fillStyle = '#FFB800';
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a - 0.22) * 20, Math.sin(a - 0.22) * 20);
    ctx.lineTo(Math.cos(a) * 34, Math.sin(a) * 34);
    ctx.lineTo(Math.cos(a + 0.22) * 20, Math.sin(a + 0.22) * 20);
    ctx.closePath();
    ctx.fill();
  }

  ctx.fillStyle = '#FFE866';
  ctx.beginPath();
  ctx.arc(0, 0, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

import { getMonsterName } from '../data/monsterThemes';
import type { MonsterTheme, ZombieType } from '../types';
import { roundRectPath } from './canvasCompat';
import type { DebrisEntity, ZombieEntity } from './engine';
import { drawTintedSprite, getZombieSprite } from './zombieSprites';

export function drawDebrisEntity(ctx: CanvasRenderingContext2D, d: DebrisEntity): void {
  const alpha = Math.max(0, Math.min(1, d.life / d.maxLife));
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(d.x, d.y);
  ctx.rotate(d.rot);

  if (d.kind === 'cone') {
    ctx.fillStyle = d.theme === 'campus' ? '#FACC15' : d.theme === 'mecha' ? '#FB923C' : '#F97316';
    ctx.beginPath();
    ctx.moveTo(-16, 13);
    ctx.lineTo(16, 13);
    ctx.lineTo(0, -19);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#FED7AA';
    ctx.fillRect(-8, -3, 16, 5);
  } else if (d.kind === 'bucket') {
    ctx.fillStyle = d.theme === 'campus' ? '#3B82F6' : '#94A3B8';
    ctx.beginPath();
    roundRectPath(ctx, -15, -13, 30, 26, 4);
    ctx.fill();
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2.5;
    ctx.stroke();
  } else if (d.kind === 'paper') {
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(-13, -16, 26, 32);
    ctx.strokeStyle = d.theme === 'campus' ? '#EF4444' : '#64748B';
    ctx.lineWidth = 2;
    ctx.strokeRect(-13, -16, 26, 32);
    ctx.fillStyle = '#94A3B8';
    ctx.fillRect(-9, -10, 18, 3);
    ctx.fillRect(-9, -2, 14, 3);
  } else if (d.kind === 'shield') {
    ctx.fillStyle =
      d.theme === 'campus'
        ? '#166534'
        : d.theme === 'mecha'
        ? 'rgba(56, 189, 248, 0.7)'
        : '#64748B';
    ctx.fillRect(-12, -20, 24, 40);
    ctx.strokeStyle = d.theme === 'campus' ? '#92400E' : '#E2E8F0';
    ctx.lineWidth = 3;
    ctx.strokeRect(-12, -20, 24, 40);
  } else if (d.kind === 'pole') {
    ctx.fillStyle = d.theme === 'campus' ? '#FBBF24' : d.theme === 'mecha' ? '#38BDF8' : '#F1F5F9';
    ctx.fillRect(-28, -3, 56, 6);
    if (d.theme === 'classic') {
      ctx.fillStyle = '#EF4444';
      ctx.fillRect(-20, -3, 10, 6);
      ctx.fillRect(10, -3, 10, 6);
    }
  } else if (d.kind === 'arm') {
    const sleeve =
      d.theme === 'campus' ? '#A855F7' : d.theme === 'mecha' ? '#475569' : '#5B4636';
    const hand =
      d.theme === 'campus' ? '#F472B6' : d.theme === 'mecha' ? '#38BDF8' : '#8DB87A';
    ctx.fillStyle = sleeve;
    ctx.beginPath();
    roundRectPath(ctx, -4, -5, 22, 10, 4);
    ctx.fill();
    ctx.fillStyle = hand;
    ctx.beginPath();
    ctx.arc(-8, 0, 6, 0, Math.PI * 2);
    ctx.fill();
  } else if (d.kind === 'head') {
    const skin =
      d.theme === 'campus'
        ? '#A855F7'
        : d.theme === 'mecha'
        ? '#475569'
        : d.zType === 'boss'
        ? '#7C62A8'
        : '#8DB87A';
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.ellipse(0, 0, 17, 19, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.45)';
    ctx.lineWidth = 2;
    ctx.stroke();
    // Dizzy X eyes
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 2.2;
    for (const ex of [-6, 5]) {
      ctx.beginPath();
      ctx.moveTo(ex - 3, -5);
      ctx.lineTo(ex + 3, 1);
      ctx.moveTo(ex + 3, -5);
      ctx.lineTo(ex - 3, 1);
      ctx.stroke();
    }
    ctx.fillStyle = '#FEF3C7';
    ctx.fillRect(-3, 7, 5, 4);
  }

  ctx.restore();
}

export function drawMonsterEntity(
  ctx: CanvasRenderingContext2D,
  z: ZombieEntity,
  theme: MonsterTheme,
  t: number
): void {
  ctx.save();
  const isVaulting = z.vaultProgress > 0;
  const jumpLift = isVaulting ? Math.sin(z.vaultProgress * Math.PI) * 115 : 0;
  const walkBob = isVaulting || z.dying ? 0 : Math.abs(Math.sin(z.animPhase)) * 4.5;
  const tilt = isVaulting
    ? -0.25 + z.vaultProgress * 0.45
    : z.eating
    ? -0.1
    : Math.sin(z.animPhase) * 0.06;

  ctx.translate(z.x, z.y);
  ctx.scale(z.scale, z.scale);

  if (z.dying) {
    ctx.globalAlpha = Math.max(0, Math.min(1, z.deathTimer / 0.28));
  }

  // Ground shadow stays on lawn even during vaulting
  const shadowScale = isVaulting ? Math.max(0.55, 1 - Math.sin(z.vaultProgress * Math.PI) * 0.45) : 1;
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 42, 30 * shadowScale, 10 * shadowScale, 0, 0, Math.PI * 2);
  ctx.fill();

  // Boss weakness golden reticle on ground
  if (!z.dying && z.type === 'boss' && z.bossWeaknessTimer > 0) {
    const pulse = 0.7 + 0.3 * Math.sin(t * 10);
    ctx.save();
    ctx.strokeStyle = `rgba(250, 204, 21, ${pulse})`;
    ctx.lineWidth = 4;
    ctx.setLineDash([10, 6]);
    ctx.beginPath();
    ctx.ellipse(0, 42, 46, 15, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  ctx.save();
  const recoilX = z.dying ? 0 : z.hitRecoil * 4.5;
  ctx.translate(recoilX, -walkBob - jumpLift);

  if (z.dying) {
    const rawFall = Math.min(1, (0.85 - z.deathTimer) / 0.52);
    const fallEase = 1 - (1 - rawFall) * (1 - rawFall);
    ctx.translate(0, 38);
    ctx.rotate(-fallEase * 1.48);
    ctx.translate(0, -38);
  } else {
    ctx.rotate(tilt);
  }

  if (theme === 'classic') {
    drawClassicZombieBody(ctx, z, t);
  } else if (theme === 'campus') {
    drawCampusMonsterBody(ctx, z, t);
  } else {
    drawMechaMonsterBody(ctx, z, t);
  }

  // Enraged steam indicator
  if (!z.dying && z.enraged) {
    const puff = (t * 2.5) % 1;
    ctx.fillStyle = `rgba(239, 68, 68, ${1 - puff})`;
    ctx.beginPath();
    ctx.arc(-14, -64 - puff * 18, 6, 0, Math.PI * 2);
    ctx.arc(14, -68 - puff * 14, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Boss weakness badge floating above head
  if (!z.dying && z.type === 'boss' && z.bossWeaknessTimer > 0) {
    ctx.save();
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -40, 32, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Ice block overlay when frozen
  if (!z.dying && z.freezeTimer > 0) {
    ctx.fillStyle = 'rgba(165, 243, 252, 0.45)';
    ctx.strokeStyle = '#67E8F9';
    ctx.lineWidth = 3;
    ctx.fillRect(-28, -68, 56, 110);
    ctx.strokeRect(-28, -68, 56, 110);
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.beginPath();
    ctx.moveTo(-20, -56);
    ctx.lineTo(14, -18);
    ctx.stroke();
  }

  ctx.restore();

  // HP, Armor & Shield bars (hidden when dying)
  if (!z.dying) {
    const totalMax = z.maxHp + z.maxArmorHp + z.maxShieldHp;
    const totalCur = Math.max(0, z.hp + z.armorHp + z.shieldHp);
    if (totalCur < totalMax || z.type === 'boss' || z.maxShieldHp > 0) {
      const bw = 66;
      const bx = -bw / 2;
      const by = -98 - jumpLift;
      ctx.fillStyle = 'rgba(0,0,0,0.65)';
      ctx.fillRect(bx, by, bw, 8);
      ctx.fillStyle = z.type === 'boss' ? '#F43F5E' : '#EF4444';
      ctx.fillRect(bx, by, bw * Math.max(0, z.hp / z.maxHp), 8);

      if (z.maxArmorHp > 0 && z.armorHp > 0) {
        ctx.fillStyle = '#FB923C';
        ctx.fillRect(bx, by - 6, bw * Math.min(1, z.armorHp / z.maxArmorHp), 5);
      }
      if (z.maxShieldHp > 0 && z.shieldHp > 0) {
        ctx.fillStyle = '#38BDF8';
        ctx.fillRect(bx, by - 6, bw * Math.min(1, z.shieldHp / z.maxShieldHp), 5);
      }
    }
  }

  ctx.restore();
}

// =========================================================================
// THEME 1: AUTHENTIC SKELETAL MULTI-PART PVZ ZOMBIE MODEL
// =========================================================================
function getDamageStage(cur: number, max: number): 0 | 1 | 2 {
  if (max <= 0) return 0;
  const r = cur / max;
  if (r > 0.66) return 0;
  if (r > 0.33) return 1;
  return 2;
}

function drawSkeletalLeg(
  ctx: CanvasRenderingContext2D,
  hipX: number,
  hipY: number,
  thighAngle: number,
  kneeAngle: number,
  pantColor: string,
  shoeColor: string,
  hasPatch: boolean
): void {
  const thighLen = 14;
  const calfLen = 13;
  const kx = hipX + Math.sin(thighAngle) * thighLen;
  const ky = hipY + Math.cos(thighAngle) * thighLen;
  const ax = kx + Math.sin(kneeAngle) * calfLen;
  const ay = ky + Math.cos(kneeAngle) * calfLen;

  // Thigh + calf
  ctx.strokeStyle = pantColor;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(hipX, hipY);
  ctx.lineTo(kx, ky);
  ctx.lineTo(ax, ay);
  ctx.stroke();

  // Tattered knee patch on front leg
  if (hasPatch) {
    ctx.fillStyle = '#475569';
    ctx.beginPath();
    roundRectPath(ctx, kx - 4.5, ky - 3, 9, 6, 2);
    ctx.fill();
  }

  // Oversized scuffed leather shoe facing left
  ctx.save();
  ctx.translate(ax - 3, ay + 2);
  ctx.fillStyle = '#2A180D';
  ctx.beginPath();
  ctx.ellipse(0, 3, 10.5, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = shoeColor;
  ctx.beginPath();
  ctx.ellipse(0, 0.5, 10, 4.8, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.beginPath();
  ctx.ellipse(-4, -1, 4, 2, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawSkeletalArm(
  ctx: CanvasRenderingContext2D,
  sx: number,
  sy: number,
  upperAng: number,
  foreAng: number,
  sleeveColor: string,
  skinColor: string,
  isStub: boolean
): void {
  if (isStub) {
    // Torn empty jacket sleeve stub when armLost === true
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(upperAng * 0.4);
    ctx.fillStyle = sleeveColor;
    ctx.beginPath();
    ctx.moveTo(0, -5);
    ctx.lineTo(-13, -4);
    ctx.lineTo(-10, -1);
    ctx.lineTo(-14, 2);
    ctx.lineTo(-10, 5);
    ctx.lineTo(0, 5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#D9E5C9';
    ctx.beginPath();
    ctx.arc(-13, 0, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  const upperLen = 14;
  const foreLen = 13;
  const ex = sx - Math.cos(upperAng) * upperLen;
  const ey = sy + Math.sin(upperAng) * upperLen;
  const hx = ex - Math.cos(foreAng) * foreLen;
  const hy = ey + Math.sin(foreAng) * foreLen;

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = sleeveColor;
  ctx.lineWidth = 8.5;
  ctx.beginPath();
  ctx.moveTo(sx, sy);
  ctx.lineTo(ex, ey);
  ctx.stroke();

  ctx.strokeStyle = sleeveColor;
  ctx.lineWidth = 7.5;
  ctx.beginPath();
  ctx.moveTo(ex, ey);
  ctx.lineTo(hx + 3, hy);
  ctx.stroke();

  // Ragged cuff
  ctx.fillStyle = '#E2E8F0';
  ctx.beginPath();
  ctx.arc(hx + 3, hy, 3.8, 0, Math.PI * 2);
  ctx.fill();

  // Zombie hand + curled fingers
  ctx.fillStyle = skinColor;
  ctx.beginPath();
  ctx.arc(hx - 1, hy, 5.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#365314';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.strokeStyle = skinColor;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(hx - 3, hy - 3);
  ctx.lineTo(hx - 8, hy - 1);
  ctx.moveTo(hx - 4, hy + 1);
  ctx.lineTo(hx - 9, hy + 3);
  ctx.stroke();
}

function drawClassicZombieBody(ctx: CanvasRenderingContext2D, z: ZombieEntity, t: number): void {
  let displayType: ZombieType = z.type;
  if (
    (z.type === 'conehead' || z.type === 'buckethead' || z.type === 'newspaper') &&
    z.armorHp <= 0
  ) {
    displayType = 'normal';
  } else if (z.type === 'screendoor' && z.shieldHp <= 0) {
    displayType = 'normal';
  }

  const spriteImg = getZombieSprite(displayType);
  if (spriteImg) {
    const targetH = z.type === 'boss' ? 132 : 126;
    const targetW = targetH * (spriteImg.naturalWidth / spriteImg.naturalHeight);
    const squash = z.dying ? 0 : Math.sin(z.animPhase * 2) * 0.032;
    const eatLean =
      z.eating && !z.dying ? -0.1 - Math.abs(Math.sin(z.animPhase * 3.5)) * 0.08 : 0;
    const dx = -targetW / 2;
    const dy = 42 - targetH;

    const tint =
      z.hitFlash > 0
        ? 'rgba(255, 255, 255, 0.58)'
        : z.freezeTimer > 0
        ? 'rgba(120, 230, 255, 0.45)'
        : z.slowTimer > 0
        ? 'rgba(80, 185, 255, 0.34)'
        : z.enraged
        ? 'rgba(255, 80, 60, 0.22)'
        : null;

    ctx.save();
    ctx.translate(0, 41);
    ctx.rotate(eatLean);
    ctx.scale(1 + squash, 1 - squash);
    ctx.translate(0, -41);
    drawTintedSprite(ctx, spriteImg, dx, dy, targetW, targetH, tint);

    if (z.armLost && !z.dying) {
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#EF4444';
      ctx.lineWidth = 2;
      ctx.beginPath();
      roundRectPath(ctx, -8, -14, 18, 9, 3);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#EF4444';
      ctx.fillRect(-1, -13, 4, 7);
      ctx.fillRect(-3, -11, 8, 3);
    }
    ctx.restore();
    return;
  }

  const isFrozen = z.freezeTimer > 0;
  const isSlowed = z.slowTimer > 0;

  const skinBase =
    z.hitFlash > 0
      ? '#FFFFFF'
      : isFrozen
      ? '#8CE8FF'
      : isSlowed
      ? '#64B5E6'
      : z.type === 'boss'
      ? '#8B6BB8'
      : '#8DBE72';
  const skinHighlight =
    z.hitFlash > 0
      ? '#FFFFFF'
      : isFrozen
      ? '#CFFAFE'
      : isSlowed
      ? '#93C5FD'
      : z.type === 'boss'
      ? '#B497DB'
      : '#B3DF96';
  const skinShadow =
    z.hitFlash > 0
      ? '#F1F5F9'
      : isFrozen
      ? '#38BDF8'
      : isSlowed
      ? '#3B82F6'
      : z.type === 'boss'
      ? '#5B3E88'
      : '#65944D';

  const coatMain =
    z.type === 'football'
      ? '#B91C1C'
      : z.type === 'boss'
      ? '#3B1D63'
      : z.type === 'newspaper'
      ? '#64748B'
      : z.type === 'polevaulter'
      ? '#DC2626'
      : '#5C4332';
  const coatDark =
    z.type === 'football'
      ? '#7F1D1D'
      : z.type === 'boss'
      ? '#241042'
      : z.type === 'newspaper'
      ? '#475569'
      : z.type === 'polevaulter'
      ? '#991B1B'
      : '#3D2B1F';

  const walkCycle = z.eating ? 0 : Math.sin(z.animPhase);
  const backLegThigh = z.eating ? -0.1 : -walkCycle * 0.42;
  const backLegKnee = z.eating ? 0.1 : backLegThigh + (walkCycle > 0 ? 0.25 : -0.15);
  const frontLegThigh = z.eating ? 0.14 : walkCycle * 0.45;
  const frontLegKnee = z.eating ? 0.05 : frontLegThigh + (walkCycle < 0 ? 0.28 : -0.12);

  // 1. Back Leg
  drawSkeletalLeg(ctx, 6, 13, backLegThigh, backLegKnee, '#1E293B', '#4A2E1B', false);

  // 2. Back Arm (always intact, reaching forward)
  const backArmAng = z.eating
    ? Math.sin(z.animPhase * 3.2) * 0.35 - 0.1
    : -0.18 + Math.sin(z.animPhase + 1.1) * 0.15;
  drawSkeletalArm(ctx, -10, -14, backArmAng, backArmAng - 0.12, coatDark, skinShadow, false);

  // 3. Front Leg
  drawSkeletalLeg(ctx, -5, 13, frontLegThigh, frontLegKnee, '#334155', '#684329', true);

  // 4. Hunched Slouched Blazer Torso
  const torsoGrad = ctx.createLinearGradient(-18, -24, 20, 18);
  torsoGrad.addColorStop(0, coatMain);
  torsoGrad.addColorStop(1, coatDark);
  ctx.fillStyle = torsoGrad;
  ctx.beginPath();
  ctx.moveTo(-16, -22);
  ctx.quadraticCurveTo(0, -27, 17, -18);
  ctx.quadraticCurveTo(22, 2, 16, 19);
  // Tattered coat tail zig-zag
  ctx.lineTo(8, 15);
  ctx.lineTo(2, 21);
  ctx.lineTo(-6, 16);
  ctx.lineTo(-14, 20);
  ctx.quadraticCurveTo(-20, 0, -16, -22);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Shirt V-collar & Swaying Tie / Archetype Jersey
  if (z.type === 'football') {
    ctx.fillStyle = '#F8FAFC';
    ctx.beginPath();
    roundRectPath(ctx, -24, -26, 48, 14, 7);
    ctx.fill();
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('88', -3, 6);
  } else if (z.type === 'polevaulter') {
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(-15, -6, 32, 6);
  } else {
    ctx.fillStyle = '#F1F5F9';
    ctx.beginPath();
    ctx.moveTo(-10, -22);
    ctx.lineTo(7, -22);
    ctx.lineTo(-2, -3);
    ctx.closePath();
    ctx.fill();

    // Lapels
    ctx.fillStyle = coatDark;
    ctx.beginPath();
    ctx.moveTo(-12, -22);
    ctx.lineTo(-4, -10);
    ctx.lineTo(-10, -7);
    ctx.closePath();
    ctx.moveTo(8, -21);
    ctx.lineTo(1, -10);
    ctx.lineTo(7, -7);
    ctx.closePath();
    ctx.fill();

    // Swaying red necktie
    const tieSway = Math.sin(z.animPhase) * 2.5;
    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.moveTo(-4, -20);
    ctx.lineTo(2, -20);
    ctx.lineTo(3 + tieSway, 2);
    ctx.lineTo(-1 + tieSway, 8);
    ctx.lineTo(-5 + tieSway, 2);
    ctx.closePath();
    ctx.fill();
  }

  // Boss brass spiked shoulder pauldrons
  if (z.type === 'boss') {
    ctx.fillStyle = '#F59E0B';
    ctx.strokeStyle = '#78350F';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(-18, -20, 9, 0, Math.PI * 2);
    ctx.arc(18, -18, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Pole vaulter red-white pole
  if (z.type === 'polevaulter' && z.hasPole) {
    ctx.save();
    const poleAngle = z.vaultProgress > 0 ? -0.9 + z.vaultProgress * 1.4 : -0.18;
    ctx.rotate(poleAngle);
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(-54, -4, 96, 6);
    ctx.fillStyle = '#EF4444';
    ctx.fillRect(-46, -4, 14, 6);
    ctx.fillRect(18, -4, 14, 6);
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(-54, -4, 96, 6);
    ctx.restore();
  }

  // 5. Iconic PvZ Lumpy Pear-Shaped Head (popped off when dying!)
  if (!z.dying) {
    const headTilt = z.eating ? Math.sin(z.animPhase * 3.5) * 0.08 : Math.sin(z.animPhase) * 0.05;
    ctx.save();
    ctx.translate(0, -40);
    ctx.rotate(headTilt);

    // Head silhouette with brow bump & underbite jaw
    const headGrad = ctx.createRadialGradient(-7, -8, 4, 0, 0, 25);
    headGrad.addColorStop(0, skinHighlight);
    headGrad.addColorStop(0.65, skinBase);
    headGrad.addColorStop(1, skinShadow);
    ctx.fillStyle = headGrad;

    ctx.beginPath();
    ctx.moveTo(-4, -24);
    ctx.bezierCurveTo(-18, -24, -22, -13, -19, -4);
    ctx.bezierCurveTo(-24, 3, -22, 16, -9, 19);
    ctx.bezierCurveTo(3, 21, 16, 17, 19, 6);
    ctx.bezierCurveTo(23, -8, 17, -23, -4, -24);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#2F4817';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // Little zombie ear on right side
    ctx.fillStyle = skinBase;
    ctx.beginPath();
    ctx.ellipse(19, 1, 4.5, 6.5, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Hair tufts or polevaulter retro hair + headband
    if (z.type === 'polevaulter') {
      ctx.fillStyle = '#1E293B';
      ctx.beginPath();
      ctx.moveTo(-12, -21);
      ctx.lineTo(14, -24);
      ctx.lineTo(25, -14);
      ctx.lineTo(18, -9);
      ctx.lineTo(-14, -14);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#EF4444';
      ctx.fillRect(-19, -17, 38, 6);
    } else {
      ctx.strokeStyle = '#1E293B';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-4, -23);
      ctx.quadraticCurveTo(-8, -32, -13, -30);
      ctx.moveTo(2, -23);
      ctx.quadraticCurveTo(4, -33, 9, -31);
      ctx.moveTo(7, -21);
      ctx.quadraticCurveTo(13, -27, 17, -25);
      ctx.stroke();
    }

    // Dark eye bags
    ctx.fillStyle = 'rgba(40, 58, 22, 0.35)';
    ctx.beginPath();
    ctx.ellipse(-9, -3, 8.5, 7, 0, 0, Math.PI * 2);
    ctx.ellipse(5, -2, 6.8, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Classic mismatched big googly eyes
    ctx.fillStyle = z.type === 'boss' ? '#FEF08A' : '#FFFFFF';
    ctx.beginPath();
    ctx.arc(-9, -5, 7.2, 0, Math.PI * 2);
    ctx.arc(5, -4, 5.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    const pupilJitter = Math.sin(t * 2.3 + z.id) * 1.1;
    ctx.fillStyle = z.type === 'boss' ? '#991B1B' : '#0F172A';
    ctx.beginPath();
    ctx.arc(-10.5 + pupilJitter, -5, 2.7, 0, Math.PI * 2);
    ctx.arc(4 - pupilJitter * 0.6, -4, 2.1, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(-11.5 + pupilJitter, -6.3, 1.0, 0, Math.PI * 2);
    ctx.arc(3.3 - pupilJitter * 0.6, -5, 0.8, 0, Math.PI * 2);
    ctx.fill();

    // Round reading glasses for newspaper zombie while paper is intact
    if (z.type === 'newspaper' && z.armorHp > 0) {
      ctx.strokeStyle = '#D97706';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(-9, -5, 8.2, 0, Math.PI * 2);
      ctx.moveTo(-1, -5);
      ctx.lineTo(0, -5);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(5, -4, 6.8, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Angry V-brows for enraged / football / boss
    if (z.enraged || z.type === 'football' || z.type === 'boss') {
      ctx.strokeStyle = '#7F1D1D';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(-16, -13);
      ctx.lineTo(-4, -9);
      ctx.moveTo(12, -12);
      ctx.lineTo(1, -8);
      ctx.stroke();
    }

    // Cartoon nostril
    ctx.fillStyle = '#365314';
    ctx.beginPath();
    ctx.arc(-6, 3, 1.6, 0, Math.PI * 2);
    ctx.fill();

    // Animated hinged chomping mouth + uneven buck teeth
    const jawOpen = z.eating ? 5.5 + Math.sin(z.animPhase * 3.5) * 3.2 : 3.2;
    ctx.fillStyle = '#450A0A';
    ctx.beginPath();
    ctx.ellipse(-4, 10, 9.5, jawOpen, -0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FB7185';
    ctx.beginPath();
    ctx.ellipse(-3, 10 + jawOpen * 0.45, 5, Math.max(1.5, jawOpen * 0.38), 0, 0, Math.PI * 2);
    ctx.fill();

    // Yellowed gap teeth
    ctx.fillStyle = '#FEF3C7';
    ctx.fillRect(-10, 10 - jawOpen + 0.5, 4, 3.8);
    ctx.fillRect(-3, 10 - jawOpen + 0.5, 4.5, 4.4);
    ctx.fillRect(3, 10 - jawOpen + 1, 3.5, 3.5);
    ctx.fillRect(-7, 10 + jawOpen - 3.6, 3.8, 3.2);

    // 3-Stage Progressive Headgear Armor
    if (z.armorHp > 0) {
      const stage = getDamageStage(z.armorHp, z.maxArmorHp);
      if (z.type === 'conehead') {
        ctx.save();
        ctx.translate(1, -18);
        ctx.rotate(stage === 2 ? 0.22 : 0.1);
        ctx.fillStyle = '#F97316';
        ctx.beginPath();
        roundRectPath(ctx, -21, -3, 42, 7, 3);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-16, -2);
        ctx.lineTo(16, -2);
        if (stage === 2) {
          ctx.lineTo(4, -32);
          ctx.lineTo(-2, -26);
          ctx.lineTo(-5, -35);
        } else {
          ctx.lineTo(1, -38);
        }
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#FFEDD5';
        ctx.beginPath();
        ctx.moveTo(-11, -12);
        ctx.lineTo(11, -12);
        ctx.lineTo(9, -19);
        ctx.lineTo(-9, -19);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#9A3412';
        ctx.lineWidth = 2.2;
        ctx.stroke();
        if (stage >= 1) {
          ctx.strokeStyle = '#431407';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(-6, -20);
          ctx.lineTo(-1, -11);
          ctx.lineTo(-5, -4);
          ctx.stroke();
        }
        ctx.restore();
      } else if (z.type === 'buckethead') {
        ctx.save();
        ctx.translate(0, -17);
        ctx.rotate(stage === 2 ? -0.14 : -0.05);
        const buckGrad = ctx.createLinearGradient(-19, -24, 19, 4);
        buckGrad.addColorStop(0, '#64748B');
        buckGrad.addColorStop(0.45, '#E2E8F0');
        buckGrad.addColorStop(1, '#475569');
        ctx.fillStyle = buckGrad;
        ctx.beginPath();
        ctx.moveTo(-19, 2);
        ctx.lineTo(-16, -25);
        ctx.lineTo(16, -25);
        ctx.lineTo(19, 2);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 2.4;
        ctx.stroke();

        // Top rim + red paint drip
        ctx.fillStyle = '#CBD5E1';
        ctx.beginPath();
        ctx.ellipse(0, -25, 16, 4.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#DC2626';
        ctx.beginPath();
        ctx.arc(8, -14, 3.5, 0, Math.PI * 2);
        ctx.fillRect(6, -15, 4, 9);
        ctx.fill();

        if (stage >= 1) {
          ctx.strokeStyle = '#1E293B';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(-11, -16);
          ctx.lineTo(-3, -10);
          ctx.lineTo(-9, -4);
          ctx.stroke();
        }
        if (stage === 2) {
          ctx.fillStyle = 'rgba(15, 23, 42, 0.55)';
          ctx.beginPath();
          ctx.ellipse(4, -8, 6, 4, 0.3, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      } else if (z.type === 'football') {
        ctx.save();
        ctx.fillStyle = '#B91C1C';
        ctx.beginPath();
        ctx.arc(0, -4, 24, Math.PI * 0.85, Math.PI * 2.15);
        ctx.fill();
        ctx.strokeStyle = '#7F1D1D';
        ctx.lineWidth = 2.2;
        ctx.stroke();
        // White racing stripe
        ctx.fillStyle = '#F8FAFC';
        ctx.fillRect(-4, -27, 8, 12);
        // Steel 3-bar faceguard cage
        ctx.strokeStyle = '#E2E8F0';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(-22, -2);
        ctx.lineTo(-8, 4);
        ctx.moveTo(-22, 4);
        ctx.lineTo(-8, 9);
        if (stage < 2) {
          ctx.moveTo(-15, -4);
          ctx.lineTo(-15, 11);
        }
        ctx.stroke();
        if (stage >= 1) {
          ctx.strokeStyle = '#1E293B';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(4, -20);
          ctx.lineTo(12, -11);
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    // Boss jeweled crown
    if (z.type === 'boss') {
      const glow = 0.78 + 0.22 * Math.sin(t * 5);
      ctx.fillStyle = `rgba(250, 204, 21, ${glow})`;
      ctx.strokeStyle = '#92400E';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-18, -20);
      ctx.lineTo(-14, -42);
      ctx.lineTo(-5, -28);
      ctx.lineTo(0, -46);
      ctx.lineTo(5, -28);
      ctx.lineTo(14, -42);
      ctx.lineTo(18, -20);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#EF4444';
      ctx.beginPath();
      ctx.arc(0, -26, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  // 6. Front Arm (switches to torn sleeve stub when armLost === true!)
  const frontArmAng = z.eating
    ? -Math.sin(z.animPhase * 3.2) * 0.35 + 0.05
    : 0.08 + Math.sin(z.animPhase) * 0.16;
  drawSkeletalArm(ctx, 4, -12, frontArmAng, frontArmAng - 0.15, coatMain, skinBase, z.armLost);

  // 7. Held Props / Shields (Newspaper, Screendoor, Boss Board)
  if (z.type === 'newspaper' && z.armorHp > 0) {
    const stage = getDamageStage(z.armorHp, z.maxArmorHp);
    ctx.save();
    ctx.fillStyle = '#F8FAFC';
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    roundRectPath(ctx, -45, -26, 28, 36, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(-41, -21, 20, 5);
    ctx.fillStyle = '#64748B';
    ctx.fillRect(-41, -13, 10, 9);
    ctx.fillRect(-29, -13, 8, 3);
    ctx.fillRect(-29, -8, 8, 3);
    ctx.fillRect(-41, -1, 20, 3);
    ctx.fillRect(-41, 4, 15, 3);
    if (stage >= 1) {
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-34, -25);
      ctx.lineTo(-28, -10);
      ctx.lineTo(-35, 9);
      ctx.stroke();
    }
    ctx.restore();
  }

  if (z.type === 'screendoor' && z.shieldHp > 0) {
    const stage = getDamageStage(z.shieldHp, z.maxShieldHp);
    ctx.save();
    if (stage === 2) ctx.rotate(-0.08);
    ctx.fillStyle = 'rgba(148, 163, 184, 0.88)';
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 3.8;
    ctx.beginPath();
    roundRectPath(ctx, -46, -34, 26, 68, 4);
    ctx.fill();
    ctx.stroke();

    // Wire mesh lattice
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.8;
    for (let gy = -24; gy <= 24; gy += 10) {
      if (stage === 2 && gy > -10 && gy < 12) continue;
      ctx.beginPath();
      ctx.moveTo(-44, gy);
      ctx.lineTo(-22, gy);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(-33, -32);
    ctx.lineTo(-33, stage === 2 ? -8 : 32);
    ctx.stroke();

    // Doorknob + damage dents
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(-25, 4, 3.2, 0, Math.PI * 2);
    ctx.fill();
    if (stage >= 1) {
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-42, -8);
      ctx.lineTo(-26, 6);
      ctx.stroke();
    }
    ctx.restore();
  }

  if (z.type === 'boss') {
    ctx.save();
    ctx.fillStyle = '#FEF08A';
    ctx.strokeStyle = '#92400E';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    roundRectPath(ctx, -50, -26, 30, 38, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#DC2626';
    ctx.font = '900 12px "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('期末', -35, -10);
    ctx.fillText('大考', -35, 5);
    ctx.restore();
  }
}

// =========================================================================
// THEME 2: CUTE CAMPUS STUDY MONSTERS (萌系校园错题怪)
// =========================================================================
function drawCampusMonsterBody(ctx: CanvasRenderingContext2D, z: ZombieEntity, t: number): void {
  const isFrozen = z.freezeTimer > 0;
  const isSlowed = z.slowTimer > 0;
  const palette: Record<ZombieType, string> = {
    normal: '#A855F7',
    conehead: '#F59E0B',
    buckethead: '#3B82F6',
    newspaper: '#FB7185',
    polevaulter: '#10B981',
    screendoor: '#14B8A6',
    football: '#EF4444',
    boss: '#7C3AED',
  };
  const bodyColor =
    z.hitFlash > 0
      ? '#FFFFFF'
      : isFrozen
      ? '#8CE8FF'
      : isSlowed
      ? '#60A5FA'
      : palette[z.type];

  const stride = z.eating ? 0 : Math.sin(z.animPhase) * 8;

  // Cute stubby feet
  ctx.fillStyle = '#312E81';
  ctx.beginPath();
  ctx.ellipse(-10 - stride, 36, 9, 6, 0, 0, Math.PI * 2);
  ctx.ellipse(10 + stride, 36, 9, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Plump rounded blob monster body
  ctx.fillStyle = bodyColor;
  ctx.beginPath();
  roundRectPath(ctx, -24, -44, 48, 76, 24);
  ctx.fill();
  ctx.strokeStyle = 'rgba(30, 27, 75, 0.45)';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Belly highlight
  ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
  ctx.beginPath();
  ctx.ellipse(0, 6, 15, 18, 0, 0, Math.PI * 2);
  ctx.fill();

  // Cute little horns / ears
  ctx.fillStyle = z.type === 'boss' ? '#FACC15' : '#F472B6';
  ctx.beginPath();
  ctx.arc(-16, -44, 7, 0, Math.PI * 2);
  ctx.arc(16, -44, 7, 0, Math.PI * 2);
  ctx.fill();

  // Glossy big anime eyes + blush
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(-9, -22, 8.5, 0, Math.PI * 2);
  ctx.arc(9, -22, 8.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1E1B4B';
  ctx.beginPath();
  ctx.arc(-10, -22, 4.5, 0, Math.PI * 2);
  ctx.arc(8, -22, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(-11.5, -24, 1.8, 0, Math.PI * 2);
  ctx.arc(6.5, -24, 1.8, 0, Math.PI * 2);
  ctx.fill();

  // Rosy cheeks
  ctx.fillStyle = 'rgba(244, 63, 94, 0.45)';
  ctx.beginPath();
  ctx.ellipse(-16, -12, 4.5, 3, 0, 0, Math.PI * 2);
  ctx.ellipse(16, -12, 4.5, 3, 0, 0, Math.PI * 2);
  ctx.fill();

  // Cute mouth (angry if enraged)
  ctx.strokeStyle = '#1E1B4B';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  if (z.enraged || z.eating) {
    ctx.arc(0, -6, 6, Math.PI, 0);
  } else {
    ctx.arc(0, -10, 6, 0.1 * Math.PI, 0.9 * Math.PI);
  }
  ctx.stroke();

  // Archetype school props!
  if (z.type === 'conehead' && z.armorHp > 0) {
    // Giant pencil-tip hat
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.moveTo(-18, -46);
    ctx.lineTo(18, -46);
    ctx.lineTo(0, -84);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#1E293B';
    ctx.beginPath();
    ctx.moveTo(-5, -73);
    ctx.lineTo(5, -73);
    ctx.lineTo(0, -84);
    ctx.closePath();
    ctx.fill();
  } else if (z.type === 'buckethead' && z.armorHp > 0) {
    // Stacked hardcover textbooks armor
    ctx.fillStyle = '#1D4ED8';
    ctx.fillRect(-20, -62, 40, 11);
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(-18, -74, 36, 11);
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(-15, -60, 30, 3);
    ctx.fillRect(-13, -72, 26, 3);
  } else if (z.type === 'newspaper' && z.armorHp > 0) {
    // "59分" Test paper shield
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 2;
    ctx.fillRect(-44, -26, 26, 34);
    ctx.strokeRect(-44, -26, 26, 34);
    ctx.fillStyle = '#EF4444';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('59', -39, -5);
  } else if (z.type === 'polevaulter' && z.hasPole) {
    // Yellow 30cm wooden ruler
    ctx.save();
    ctx.rotate(z.vaultProgress > 0 ? -0.9 + z.vaultProgress * 1.4 : -0.18);
    ctx.fillStyle = '#FBBF24';
    ctx.strokeStyle = '#92400E';
    ctx.lineWidth = 2;
    ctx.fillRect(-48, -4, 88, 8);
    ctx.strokeRect(-48, -4, 88, 8);
    ctx.restore();
  } else if (z.type === 'screendoor' && z.shieldHp > 0) {
    // Green classroom blackboard shield!
    ctx.fillStyle = '#166534';
    ctx.strokeStyle = '#92400E';
    ctx.lineWidth = 4;
    ctx.beginPath();
    roundRectPath(ctx, -45, -32, 26, 62, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#F8FAFC';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText('1+1', -41, -4);
    ctx.fillText('=?', -39, 10);
  } else if (z.type === 'football' && z.armorHp > 0) {
    // Twin-bell alarm clock ears
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(-16, -50, 9, 0, Math.PI * 2);
    ctx.arc(16, -50, 9, 0, Math.PI * 2);
    ctx.fill();
  } else if (z.type === 'boss') {
    // Crown + giant red X exam gavel
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.moveTo(-18, -48);
    ctx.lineTo(-12, -70);
    ctx.lineTo(0, -56);
    ctx.lineTo(12, -70);
    ctx.lineTo(18, -48);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#F8FAFC';
    ctx.strokeStyle = '#DC2626';
    ctx.lineWidth = 3;
    ctx.fillRect(-48, -24, 28, 36);
    ctx.strokeRect(-48, -24, 28, 36);
    ctx.strokeStyle = '#DC2626';
    ctx.beginPath();
    ctx.moveTo(-42, -16);
    ctx.lineTo(-26, 4);
    ctx.moveTo(-26, -16);
    ctx.lineTo(-42, 4);
    ctx.stroke();
    void t;
  }
}

// =========================================================================
// THEME 3: SCI-FI MECHA & ALIEN LEGION (机甲外星军团)
// =========================================================================
function drawMechaMonsterBody(ctx: CanvasRenderingContext2D, z: ZombieEntity, t: number): void {
  const isFrozen = z.freezeTimer > 0;
  const isSlowed = z.slowTimer > 0;
  const hullColor =
    z.hitFlash > 0
      ? '#FFFFFF'
      : isFrozen
      ? '#8CE8FF'
      : isSlowed
      ? '#60A5FA'
      : z.type === 'newspaper'
      ? '#22C55E'
      : z.type === 'football'
      ? '#DC2626'
      : z.type === 'boss'
      ? '#4C1D95'
      : '#475569';

  const visorColor = z.enraged || z.type === 'football' || z.type === 'boss' ? '#F43F5E' : '#38BDF8';
  const stride = z.eating ? 0 : Math.sin(z.animPhase) * 8;

  // Hydraulic mech legs
  ctx.strokeStyle = '#1E293B';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(-9, 14);
  ctx.lineTo(-11 - stride, 39);
  ctx.moveTo(9, 14);
  ctx.lineTo(11 + stride, 39);
  ctx.stroke();

  // Chassis
  ctx.fillStyle = hullColor;
  ctx.strokeStyle = '#94A3B8';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  roundRectPath(ctx, -21, -24, 42, 42, 8);
  ctx.fill();
  ctx.stroke();

  // Glowing power core
  const corePulse = 0.65 + 0.35 * Math.sin(t * 7);
  ctx.fillStyle = `rgba(56, 189, 248, ${corePulse})`;
  ctx.beginPath();
  ctx.arc(0, -4, 7, 0, Math.PI * 2);
  ctx.fill();

  // Mech head / Alien dome
  ctx.fillStyle = hullColor;
  ctx.beginPath();
  roundRectPath(ctx, -19, -58, 38, 30, 10);
  ctx.fill();
  ctx.stroke();

  // Glowing visor
  ctx.fillStyle = '#0F172A';
  ctx.beginPath();
  roundRectPath(ctx, -15, -49, 26, 12, 4);
  ctx.fill();
  ctx.fillStyle = visorColor;
  ctx.fillRect(-13, -45, 22, 4);

  // Jetpack flames for polevaulter
  if (z.type === 'polevaulter' && z.hasPole) {
    ctx.fillStyle = '#38BDF8';
    ctx.beginPath();
    ctx.moveTo(18, -14);
    ctx.lineTo(36 + Math.sin(t * 30) * 6, -6);
    ctx.lineTo(18, 4);
    ctx.closePath();
    ctx.fill();
  }

  // Conehead radar antenna
  if (z.type === 'conehead' && z.armorHp > 0) {
    ctx.fillStyle = '#FB923C';
    ctx.beginPath();
    ctx.moveTo(-16, -58);
    ctx.lineTo(16, -58);
    ctx.lineTo(0, -88);
    ctx.closePath();
    ctx.fill();
  }

  // Buckethead titanium dome
  if (z.type === 'buckethead' && z.armorHp > 0) {
    ctx.fillStyle = '#CBD5E1';
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, -56, 22, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Newspaper alien holo-tablet
  if (z.type === 'newspaper' && z.armorHp > 0) {
    ctx.fillStyle = 'rgba(52, 211, 153, 0.55)';
    ctx.strokeStyle = '#6EE7B7';
    ctx.lineWidth = 2.5;
    ctx.fillRect(-43, -28, 22, 36);
    ctx.strokeRect(-43, -28, 22, 36);
  }

  // Screendoor energy barrier shield
  if (z.type === 'screendoor' && z.shieldHp > 0) {
    ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
    ctx.strokeStyle = '#7DD3FC';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    roundRectPath(ctx, -45, -36, 22, 70, 8);
    ctx.fill();
    ctx.stroke();
  }

  // Football turbo fins
  if (z.type === 'football' && z.armorHp > 0) {
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.moveTo(8, -58);
    ctx.lineTo(24, -76);
    ctx.lineTo(16, -54);
    ctx.closePath();
    ctx.fill();
  }

  // Boss twin cannons & energy crown
  if (z.type === 'boss') {
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(-26, -32, 12, 10);
    ctx.fillRect(14, -32, 12, 10);
    ctx.fillStyle = '#A855F7';
    ctx.beginPath();
    ctx.moveTo(-16, -58);
    ctx.lineTo(-10, -78);
    ctx.lineTo(0, -64);
    ctx.lineTo(10, -78);
    ctx.lineTo(16, -58);
    ctx.closePath();
    ctx.fill();
  }
}

// =========================================================================
// HOME SCREEN LIVE MONSTER PREVIEW STRIP
// =========================================================================
export function drawThemePreview(
  ctx: CanvasRenderingContext2D,
  theme: MonsterTheme,
  w: number,
  h: number,
  t: number
): void {
  ctx.clearRect(0, 0, w, h);

  // Sky & mini grass strip
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.65);
  if (theme === 'mecha') {
    sky.addColorStop(0, '#0F172A');
    sky.addColorStop(1, '#1E3A5F');
  } else if (theme === 'campus') {
    sky.addColorStop(0, '#60A5FA');
    sky.addColorStop(1, '#FEF3C7');
  } else {
    sky.addColorStop(0, '#56B8F5');
    sky.addColorStop(1, '#BCE9FF');
  }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = theme === 'mecha' ? '#244A39' : '#56B138';
  ctx.fillRect(0, h * 0.62, w, h * 0.38);
  ctx.fillStyle = theme === 'mecha' ? '#2D5C46' : '#6AC447';
  for (let i = 0; i < 6; i += 2) {
    ctx.fillRect((i * w) / 6, h * 0.62, w / 6, h * 0.38);
  }

  const showcase: Array<{ type: ZombieType; x: number; scale: number }> = [
    { type: 'polevaulter', x: w * 0.2, scale: 0.78 },
    { type: 'screendoor', x: w * 0.5, scale: 0.78 },
    { type: 'boss', x: w * 0.8, scale: 0.92 },
  ];

  for (const item of showcase) {
    const fakeZombie: ZombieEntity = {
      id: 0,
      type: item.type,
      row: 0,
      x: item.x,
      y: h * 0.62,
      hp: 100,
      maxHp: 100,
      armorHp: 100,
      maxArmorHp: 100,
      shieldHp: item.type === 'screendoor' ? 100 : 0,
      maxShieldHp: item.type === 'screendoor' ? 100 : 0,
      hasPole: item.type === 'polevaulter',
      vaultProgress: 0,
      vaultStartX: 0,
      vaultEndX: 0,
      enraged: false,
      bossSkillTimer: 9,
      bossWeaknessTimer: 0,
      bossSkillStep: 0,
      speed: 25,
      biteDps: 50,
      slowTimer: 0,
      freezeTimer: 0,
      hitFlash: 0,
      hitRecoil: 0,
      armLost: false,
      dying: false,
      deathTimer: 0,
      eating: false,
      animPhase: t * 3.5 + item.x * 0.02,
      summonTimer: 10,
      scale: item.scale,
    };
    drawMonsterEntity(ctx, fakeZombie, theme, t);

    ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
    ctx.beginPath();
    roundRectPath(ctx, item.x - 56, h - 28, 112, 22, 8);
    ctx.fill();

    ctx.fillStyle = '#FFF9EA';
    ctx.font = 'bold 13px "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(getMonsterName(theme, item.type), item.x, h - 13);
  }
}

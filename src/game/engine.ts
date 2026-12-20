import { LEVELS, PLANT_CATALOG, PLANT_ORDER, ZOMBIE_CATALOG } from '../data/levels';
import { getMonsterName } from '../data/monsterThemes';
import type {
  GameMode,
  GameOverSummary,
  HudSnapshot,
  LevelConfig,
  MonsterTheme,
  PendingPlantRequest,
  PlantType,
  QuizRequest,
  ZombieType,
} from '../types';
import { sound } from './sound';

export const CANVAS_W = 1920;
export const CANVAS_H = 1080;
export const GRID_ROWS = 5;
export const GRID_COLS = 9;
export const LAWN_LEFT = 260;
export const LAWN_TOP = 228;
export const CELL_W = 158;
export const CELL_H = 148;
export const LAWN_RIGHT = LAWN_LEFT + GRID_COLS * CELL_W; // 1682
export const LAWN_BOTTOM = LAWN_TOP + GRID_ROWS * CELL_H; // 968

export interface PlantEntity {
  id: number;
  type: PlantType;
  row: number;
  col: number;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  armorHp: number;
  actionTimer: number;
  recoil: number;
  fuseTimer: number;
  ultBurstRemaining: number;
  ultBurstTimer: number;
  ultGlowTimer: number;
  animPhase: number;
}

export interface ZombieEntity {
  id: number;
  type: ZombieType;
  row: number;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  armorHp: number;
  maxArmorHp: number;
  shieldHp: number;
  maxShieldHp: number;
  hasPole: boolean;
  vaultProgress: number;
  vaultStartX: number;
  vaultEndX: number;
  enraged: boolean;
  bossSkillTimer: number;
  bossWeaknessTimer: number;
  bossSkillStep: number;
  speed: number;
  biteDps: number;
  slowTimer: number;
  freezeTimer: number;
  hitFlash: number;
  hitRecoil: number;
  armLost: boolean;
  dying: boolean;
  deathTimer: number;
  eating: boolean;
  animPhase: number;
  summonTimer: number;
  scale: number;
}

export type DebrisKind = 'cone' | 'bucket' | 'paper' | 'shield' | 'pole' | 'arm' | 'head';

export interface DebrisEntity {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vrot: number;
  kind: DebrisKind;
  theme: MonsterTheme;
  zType?: ZombieType;
  life: number;
  maxLife: number;
}

export interface ProjectileEntity {
  id: number;
  row: number;
  x: number;
  y: number;
  vx: number;
  damage: number;
  isIce: boolean;
  isMega: boolean;
}

export interface SunEntity {
  id: number;
  x: number;
  y: number;
  targetY: number;
  vy: number;
  value: number;
  age: number;
  collecting: boolean;
}

export interface MowerEntity {
  row: number;
  x: number;
  y: number;
  state: 'idle' | 'active' | 'spent';
}

export interface ParticleEntity {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
}

export interface FloatingTextEntity {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
  scale: number;
}

export interface FlameRowEntity {
  row: number;
  timer: number;
  maxTimer: number;
}

export interface LightningBoltEntity {
  x: number;
  y: number;
  timer: number;
  maxTimer: number;
}

export interface EngineCallbacks {
  onHudSync: (hud: HudSnapshot) => void;
  onRequestQuiz: (req: QuizRequest) => void;
  onGameOver: (summary: GameOverSummary) => void;
}

export class PvzGameEngine {
  public readonly level: LevelConfig;
  public readonly mode: GameMode;
  public readonly monsterTheme: MonsterTheme;
  private callbacks: EngineCallbacks;

  private nextId = 1;
  private rafId: number | null = null;
  private lastTs = 0;
  private hudAccum = 0;

  public time = 0;
  public status: 'intro' | 'playing' | 'victory' | 'defeat' = 'intro';
  public paused = false;
  public quizActive = false;
  public quizFreezeWorld = false;

  public sun: number;
  public plantFood = 1;
  public cooldowns: Record<PlantType, number> = {
    sunflower: 0,
    peashooter: 0,
    wallnut: 0,
    snowpea: 0,
    repeater: 0,
    cherrybomb: 0,
    jalapeno: 0,
  };

  public selectedPlant: PlantType = 'peashooter';
  public shovelMode = false;
  public focusZone: 'hud' | 'lawn' = 'lawn';
  public hudFocusIndex = 1;
  public cursorRow = 2;
  public cursorCol = 1;

  public plants: PlantEntity[] = [];
  public zombies: ZombieEntity[] = [];
  public projectiles: ProjectileEntity[] = [];
  public suns: SunEntity[] = [];
  public mowers: MowerEntity[] = [];
  public particles: ParticleEntity[] = [];
  public floatingTexts: FloatingTextEntity[] = [];
  public flameRows: FlameRowEntity[] = [];
  public lightningBolts: LightningBoltEntity[] = [];
  public debris: DebrisEntity[] = [];

  public waveIndex = 0;
  private waveTimer = 0;
  private spawnQueue: Array<{ type: ZombieType; row: number; delay: number }> = [];
  private skyDropTimer = 4.5;
  private introTimer = 1.9;

  public bannerText = '准备... 放... 植物！';
  public bannerTimer = 1.9;
  public bannerAccent = '#FFE047';

  public streak = 0;
  public bestStreak = 0;
  public answeredCount = 0;
  public correctCount = 0;
  public score = 0;
  public sessionWrongIds: string[] = [];

  constructor(
    levelId: number,
    mode: GameMode,
    monsterTheme: MonsterTheme,
    callbacks: EngineCallbacks
  ) {
    this.level = LEVELS.find((l) => l.id === levelId) || LEVELS[0];
    this.mode = mode;
    this.monsterTheme = monsterTheme;
    this.callbacks = callbacks;
    this.sun = mode === 'relaxed' ? 150 : 100;

    for (let r = 0; r < GRID_ROWS; r++) {
      this.mowers.push({
        row: r,
        x: LAWN_LEFT - 68,
        y: LAWN_TOP + r * CELL_H + CELL_H * 0.56,
        state: 'idle',
      });
    }

    this.waveTimer = this.level.waves[0]?.delayAfterPrev ?? 5;
    this.syncHud();
  }

  public start(): void {
    if (this.rafId !== null) return;
    this.lastTs = performance.now();
    const tick = (now: number) => {
      const rawDt = (now - this.lastTs) / 1000;
      this.lastTs = now;
      const dt = Math.min(0.05, Math.max(0, rawDt));
      this.update(dt);
      this.rafId = window.requestAnimationFrame(tick);
    };
    this.rafId = window.requestAnimationFrame(tick);
  }

  public destroy(): void {
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  public getHudSnapshot(): HudSnapshot {
    const boss = this.zombies.find((z) => z.type === 'boss' && !z.dying);
    const totalWaves = this.level.waves.length;
    const waveProgress =
      totalWaves > 0
        ? Math.min(1, (this.waveIndex + (this.waveIndex < totalWaves ? 0 : 1)) / totalWaves)
        : 0;

    return {
      sun: this.sun,
      plantFood: this.plantFood,
      cooldowns: { ...this.cooldowns },
      selectedPlant: this.selectedPlant,
      shovelMode: this.shovelMode,
      focusZone: this.focusZone,
      hudFocusIndex: this.hudFocusIndex,
      cursorRow: this.cursorRow,
      cursorCol: this.cursorCol,
      waveIndex: this.waveIndex,
      totalWaves,
      progress: waveProgress,
      streak: this.streak,
      bestStreak: this.bestStreak,
      answeredCount: this.answeredCount,
      correctCount: this.correctCount,
      score: this.score,
      bossHp: boss ? Math.max(0, Math.round(boss.hp)) : 0,
      bossMaxHp: boss ? boss.maxHp : 0,
      bossWeaknessTimer: boss ? Math.max(0, boss.bossWeaknessTimer) : 0,
      paused: this.paused,
      status: this.status,
    };
  }

  private syncHud(): void {
    this.callbacks.onHudSync(this.getHudSnapshot());
  }

  public setPaused(val: boolean): void {
    if (this.status === 'victory' || this.status === 'defeat') return;
    this.paused = val;
    this.syncHud();
  }

  public setQuizState(active: boolean, freezeWorld = false): void {
    this.quizActive = active;
    this.quizFreezeWorld = freezeWorld;
    this.syncHud();
  }

  public focusHudIndex(index: number): void {
    if (this.quizActive || this.paused || this.status === 'victory' || this.status === 'defeat') return;
    if (index < 0 || index > 10) return;
    this.focusZone = 'hud';
    this.hudFocusIndex = index;
    this.syncHud();
  }

  public selectPlantByType(type: PlantType): void {
    this.selectedPlant = type;
    this.shovelMode = false;
    this.hudFocusIndex = PLANT_ORDER.indexOf(type);
    sound.playConfirm();
    this.syncHud();
  }

  public toggleShovel(): void {
    this.shovelMode = !this.shovelMode;
    this.hudFocusIndex = 9;
    sound.playConfirm();
    this.syncHud();
  }

  public requestManualQuiz(): void {
    if (this.quizActive || this.paused || this.status === 'victory' || this.status === 'defeat') return;
    sound.playConfirm();
    this.callbacks.onRequestQuiz({
      reason: 'manual',
      rewardSun: 100,
    });
  }

  public handleCanvasClick(canvasX: number, canvasY: number): void {
    if (this.paused || this.quizActive || this.status === 'victory' || this.status === 'defeat') return;

    // Check clicking a floating sun directly
    for (const s of this.suns) {
      if (!s.collecting && Math.hypot(canvasX - s.x, canvasY - s.y) <= 58) {
        this.collectSun(s);
        this.syncHud();
        return;
      }
    }

    if (canvasX >= LAWN_LEFT && canvasX < LAWN_RIGHT && canvasY >= LAWN_TOP && canvasY < LAWN_BOTTOM) {
      const col = Math.floor((canvasX - LAWN_LEFT) / CELL_W);
      const row = Math.floor((canvasY - LAWN_TOP) / CELL_H);
      this.focusZone = 'lawn';
      this.cursorRow = row;
      this.cursorCol = col;
      this.handleLawnConfirm();
      this.syncHud();
    }
  }

  public handleTvAction(action: string): boolean {
    if (this.status === 'victory' || this.status === 'defeat' || this.paused || this.quizActive) {
      return false;
    }

    if (action.startsWith('digit')) {
      const idx = Number(action.replace('digit', '')) - 1;
      if (idx >= 0 && idx < PLANT_ORDER.length) {
        this.selectPlantByType(PLANT_ORDER[idx]);
        this.focusZone = 'lawn';
        this.syncHud();
        return true;
      }
    }

    if (action === 'quiz') {
      this.requestManualQuiz();
      return true;
    }

    if (action === 'ult') {
      this.triggerUltimate();
      return true;
    }

    if (action === 'shovel') {
      this.toggleShovel();
      if (this.shovelMode) this.focusZone = 'lawn';
      this.syncHud();
      return true;
    }

    if (action === 'menu') {
      this.setPaused(true);
      return true;
    }

    if (action === 'back') {
      if (this.shovelMode) {
        this.shovelMode = false;
        sound.playFocus();
        this.syncHud();
        return true;
      }
      this.setPaused(true);
      return true;
    }

    if (this.focusZone === 'hud') {
      if (action === 'left') {
        this.hudFocusIndex = (this.hudFocusIndex + 10) % 11;
        sound.playFocus();
        this.syncHud();
        return true;
      }
      if (action === 'right') {
        this.hudFocusIndex = (this.hudFocusIndex + 1) % 11;
        sound.playFocus();
        this.syncHud();
        return true;
      }
      if (action === 'down') {
        this.focusZone = 'lawn';
        this.cursorRow = 0;
        if (this.hudFocusIndex < 7) {
          this.cursorCol = Math.min(GRID_COLS - 1, this.hudFocusIndex);
        }
        this.collectNearbySuns();
        sound.playFocus();
        this.syncHud();
        return true;
      }
      if (action === 'ok') {
        if (this.hudFocusIndex >= 0 && this.hudFocusIndex < 7) {
          this.selectPlantByType(PLANT_ORDER[this.hudFocusIndex]);
          this.focusZone = 'lawn';
        } else if (this.hudFocusIndex === 7) {
          this.requestManualQuiz();
        } else if (this.hudFocusIndex === 8) {
          this.triggerUltimate();
        } else if (this.hudFocusIndex === 9) {
          this.toggleShovel();
          if (this.shovelMode) this.focusZone = 'lawn';
        } else if (this.hudFocusIndex === 10) {
          this.setPaused(true);
        }
        this.syncHud();
        return true;
      }
      return false;
    }

    // focusZone === 'lawn'
    if (action === 'up') {
      if (this.cursorRow > 0) {
        this.cursorRow -= 1;
        this.collectNearbySuns();
        sound.playFocus();
      } else {
        this.focusZone = 'hud';
        this.hudFocusIndex = PLANT_ORDER.indexOf(this.selectedPlant);
        if (this.hudFocusIndex < 0) this.hudFocusIndex = 0;
        sound.playFocus();
      }
      this.syncHud();
      return true;
    }
    if (action === 'down') {
      if (this.cursorRow < GRID_ROWS - 1) {
        this.cursorRow += 1;
        this.collectNearbySuns();
        sound.playFocus();
      }
      this.syncHud();
      return true;
    }
    if (action === 'left') {
      if (this.cursorCol > 0) {
        this.cursorCol -= 1;
        this.collectNearbySuns();
        sound.playFocus();
      }
      this.syncHud();
      return true;
    }
    if (action === 'right') {
      if (this.cursorCol < GRID_COLS - 1) {
        this.cursorCol += 1;
        this.collectNearbySuns();
        sound.playFocus();
      }
      this.syncHud();
      return true;
    }
    if (action === 'ok') {
      this.handleLawnConfirm();
      this.syncHud();
      return true;
    }

    return false;
  }

  private collectNearbySuns(): void {
    const cx = LAWN_LEFT + this.cursorCol * CELL_W + CELL_W / 2;
    const cy = LAWN_TOP + this.cursorRow * CELL_H + CELL_H / 2;
    for (const s of this.suns) {
      if (!s.collecting && Math.hypot(s.x - cx, s.y - cy) <= CELL_W * 0.9) {
        this.collectSun(s);
      }
    }
  }

  private collectSun(s: SunEntity): void {
    if (s.collecting) return;
    s.collecting = true;
    this.sun += s.value;
    this.score += 10;
    sound.playSun();
    this.spawnFloatingText(s.x, s.y - 20, `+${s.value} ☀️`, '#FFE047', 1.0);
  }

  private handleLawnConfirm(): void {
    this.collectNearbySuns();

    const row = this.cursorRow;
    const col = this.cursorCol;
    const existingIdx = this.plants.findIndex((p) => p.row === row && p.col === col);

    if (this.shovelMode) {
      if (existingIdx !== -1) {
        const removed = this.plants[existingIdx];
        this.plants.splice(existingIdx, 1);
        const cx = LAWN_LEFT + col * CELL_W + CELL_W / 2;
        const cy = LAWN_TOP + row * CELL_H + CELL_H / 2;
        this.spawnBurst(cx, cy, '#9E7852', 10);
        this.spawnFloatingText(cx, cy - 20, `已铲除 ${PLANT_CATALOG[removed.type].name}`, '#FFCF70', 0.95);
        sound.playConfirm();
      }
      this.shovelMode = false;
      return;
    }

    const cx = LAWN_LEFT + col * CELL_W + CELL_W / 2;
    const cy = LAWN_TOP + row * CELL_H + CELL_H / 2;

    if (existingIdx !== -1) {
      const existing = this.plants[existingIdx];
      if (this.plantFood > 0 && existing.type !== 'cherrybomb' && existing.type !== 'jalapeno') {
        this.spawnFloatingText(cx, cy - 30, '已有植物 · 按大招键可强化!', '#6FF0FF', 0.95);
      } else {
        this.spawnFloatingText(cx, cy - 30, '这里已经种了植物!', '#FFD87D', 0.95);
      }
      sound.playFocus();
      return;
    }

    const item = PLANT_CATALOG[this.selectedPlant];
    if (this.cooldowns[this.selectedPlant] > 0) {
      this.spawnFloatingText(cx, cy - 25, `冷却中 (${Math.ceil(this.cooldowns[this.selectedPlant])}s)`, '#FFB56B', 1.0);
      sound.playFocus();
      return;
    }

    if (this.sun >= item.cost) {
      this.placePlant(this.selectedPlant, row, col, true);
      return;
    }

    // Not enough sun
    if (this.mode === 'relaxed') {
      sound.playConfirm();
      this.callbacks.onRequestQuiz({
        reason: 'plant_shortage',
        pendingPlant: { type: this.selectedPlant, row, col },
        rewardSun: Math.max(100, item.cost),
      });
    } else {
      this.spawnFloatingText(cx, cy - 25, '阳光不足！请按答题键赚阳光', '#FF9F68', 1.05);
      sound.playWrong();
    }
  }

  private placePlant(type: PlantType, row: number, col: number, chargeSun: boolean): void {
    const item = PLANT_CATALOG[type];
    if (chargeSun) {
      this.sun = Math.max(0, this.sun - item.cost);
    }
    this.cooldowns[type] = item.cooldown;
    const x = LAWN_LEFT + col * CELL_W + CELL_W / 2;
    const y = LAWN_TOP + row * CELL_H + CELL_H * 0.56;

    this.plants.push({
      id: this.nextId++,
      type,
      row,
      col,
      x,
      y,
      hp: item.maxHp,
      maxHp: item.maxHp,
      armorHp: 0,
      actionTimer: type === 'sunflower' ? 3.5 : 0.7,
      recoil: 0,
      fuseTimer: type === 'cherrybomb' ? 0.65 : type === 'jalapeno' ? 0.5 : 0,
      ultBurstRemaining: 0,
      ultBurstTimer: 0,
      ultGlowTimer: 0,
      animPhase: Math.random() * Math.PI * 2,
    });

    this.spawnBurst(x, y, item.accentColor, 12);
    sound.playPlant();
    this.syncHud();
  }

  public triggerUltimate(): void {
    if (this.paused || this.quizActive || this.status === 'victory' || this.status === 'defeat') return;
    if (this.plantFood <= 0) {
      this.spawnFloatingText(CANVAS_W / 2, 260, '没有能量豆了！连对3题可获能量豆 ⚡', '#7BEBFF', 1.1);
      sound.playFocus();
      return;
    }

    const isEligible = (p: PlantEntity) => p.type !== 'cherrybomb' && p.type !== 'jalapeno';
    let target: PlantEntity | undefined;

    if (this.focusZone === 'lawn') {
      target = this.plants.find(
        (p) => p.row === this.cursorRow && p.col === this.cursorCol && isEligible(p)
      );
    }

    if (!target) {
      const eligible = this.plants.filter(isEligible);
      if (eligible.length > 0) {
        eligible.sort((a, b) => {
          const priority = (p: PlantEntity): number => {
            const hasZombiesInRow = this.zombies.some((z) => !z.dying && z.row === p.row) ? 20 : 0;
            if (p.type === 'snowpea') return 50 + hasZombiesInRow;
            if (p.type === 'repeater') return 45 + hasZombiesInRow;
            if (p.type === 'peashooter') return 35 + hasZombiesInRow;
            if (p.type === 'wallnut') return 25 + (p.hp < p.maxHp * 0.7 ? 30 : 0);
            return 15;
          };
          return priority(b) - priority(a);
        });
        target = eligible[0];
      }
    }

    this.plantFood -= 1;
    sound.playUlt();

    if (!target) {
      // Global Sun Blessing when no plants on lawn
      this.sun += 125;
      for (const z of this.zombies) {
        if (z.dying) continue;
        z.x = Math.min(CANVAS_W - 100, z.x + 95);
        z.slowTimer = Math.max(z.slowTimer, 2.5);
      }
      this.spawnFloatingText(CANVAS_W / 2, 340, '⚡ 阳光祝福！+125 ☀️ 击退僵尸！', '#FFE047', 1.35);
      this.spawnBurst(CANVAS_W / 2, 360, '#FFE047', 24);
      this.syncHud();
      return;
    }

    target.ultGlowTimer = 2.0;

    if (target.type === 'sunflower') {
      this.sun += 150;
      this.spawnBurst(target.x, target.y, '#FFE866', 24);
      this.spawnFloatingText(target.x, target.y - 45, '⚡ 向日葵大爆发！+150 ☀️', '#FFE047', 1.2);
    } else if (target.type === 'peashooter' || target.type === 'repeater') {
      target.ultBurstRemaining = 16;
      target.ultBurstTimer = 0;
      this.spawnBurst(target.x, target.y, '#98F068', 18);
      this.spawnFloatingText(target.x, target.y - 45, '⚡ 超级豌豆弹幕！', '#98F068', 1.2);
    } else if (target.type === 'snowpea') {
      sound.playFreeze();
      for (const z of this.zombies) {
        if (z.dying) continue;
        z.freezeTimer = Math.max(z.freezeTimer, 5.0);
        this.damageZombie(z, 90, false, { bypassShield: true });
        this.spawnBurst(z.x, z.y - 20, '#A9ECFF', 10);
      }
      this.spawnFloatingText(target.x, target.y - 45, '⚡ 全屏绝对零度冰封！', '#A9ECFF', 1.25);
    } else if (target.type === 'wallnut') {
      target.hp = target.maxHp;
      target.armorHp = 1600;
      this.spawnBurst(target.x, target.y, '#E6EEF7', 20);
      this.spawnFloatingText(target.x, target.y - 45, '⚡ 钢铁坚果护甲激活！', '#E6EEF7', 1.2);
    }

    this.syncHud();
  }

  public applyQuizOutcome(opts: {
    questionId: string;
    isCorrect: boolean;
    rewardSun: number;
    pendingPlant?: PendingPlantRequest;
  }): void {
    this.answeredCount += 1;

    if (!opts.isCorrect) {
      this.streak = 0;
      if (!this.sessionWrongIds.includes(opts.questionId)) {
        this.sessionWrongIds.push(opts.questionId);
      }
      this.spawnFloatingText(CANVAS_W / 2, 260, '继续加油！错题已收入错题本 📓', '#FFB27A', 1.1);
      this.syncHud();
      return;
    }

    this.correctCount += 1;
    this.streak += 1;
    this.bestStreak = Math.max(this.bestStreak, this.streak);

    const streakBonus = this.streak >= 2 ? Math.min(50, (this.streak - 1) * 15) : 0;
    const totalSun = opts.rewardSun + streakBonus;
    this.sun += totalSun;
    this.score += 120 + streakBonus;

    let foodEarned = false;
    if (this.streak > 0 && this.streak % 3 === 0 && this.plantFood < 3) {
      this.plantFood += 1;
      foodEarned = true;
    }

    const msg = foodEarned
      ? `🎉 3连对奖励！+${totalSun} ☀️ & +1 ⚡能量豆!`
      : this.streak >= 2
      ? `🔥 连对 x${this.streak}！+${totalSun} ☀️`
      : `✅ 答对啦！+${totalSun} ☀️`;
    this.spawnFloatingText(CANVAS_W / 2, 255, msg, '#FFE047', 1.25);

    if (opts.pendingPlant) {
      const { type, row, col } = opts.pendingPlant;
      const occupied = this.plants.some((p) => p.row === row && p.col === col);
      const item = PLANT_CATALOG[type];
      if (!occupied && this.sun >= item.cost) {
        this.placePlant(type, row, col, true);
      }
    }

    // Knowledge Lightning strikes Boss if active!
    const boss = this.zombies.find((z) => z.type === 'boss' && !z.dying);
    if (boss) {
      this.lightningBolts.push({
        x: boss.x,
        y: boss.y - 30,
        timer: 0.45,
        maxTimer: 0.45,
      });
      const lightningDmg = boss.bossWeaknessTimer > 0 ? 220 : 200;
      this.damageZombie(boss, lightningDmg, false, { bypassShield: true });
      boss.bossWeaknessTimer = 6.0;
      this.spawnBurst(boss.x, boss.y - 30, '#FFE866', 24);
      this.spawnFloatingText(
        boss.x,
        boss.y - 125,
        '⚡ 智慧闪电破防！6秒弱点暴击！',
        '#FFE047',
        1.3
      );
      sound.playUlt();
    }

    this.syncHud();
  }

  private update(rawDt: number): void {
    if (this.paused || this.status === 'victory' || this.status === 'defeat') {
      return;
    }

    let timeScale = 1;
    if (this.quizActive) {
      if (this.quizFreezeWorld || this.mode === 'relaxed') {
        timeScale = 0;
      } else {
        timeScale = 0.2;
      }
    }

    const dt = rawDt * timeScale;
    if (dt <= 0) {
      return;
    }

    this.time += dt;

    if (this.bannerTimer > 0) {
      this.bannerTimer = Math.max(0, this.bannerTimer - dt);
    }

    if (this.status === 'intro') {
      this.introTimer -= dt;
      if (this.introTimer <= 0) {
        this.status = 'playing';
        this.syncHud();
      }
      return;
    }

    // Cooldowns
    for (const key of PLANT_ORDER) {
      if (this.cooldowns[key] > 0) {
        this.cooldowns[key] = Math.max(0, this.cooldowns[key] - dt);
      }
    }

    // Sky Sun drops
    this.skyDropTimer -= dt;
    if (this.skyDropTimer <= 0) {
      this.skyDropTimer = this.level.skyDropInterval;
      const col = Math.floor(Math.random() * (GRID_COLS - 1));
      const row = Math.floor(Math.random() * GRID_ROWS);
      this.suns.push({
        id: this.nextId++,
        x: LAWN_LEFT + col * CELL_W + CELL_W * (0.3 + Math.random() * 0.4),
        y: 120,
        targetY: LAWN_TOP + row * CELL_H + CELL_H * 0.5,
        vy: 115,
        value: 25,
        age: 0,
        collecting: false,
      });
    }

    // Wave spawning
    this.updateWaves(dt);

    // Plants update
    this.updatePlants(dt);

    // Projectiles update
    this.updateProjectiles(dt);

    // Zombies update
    this.updateZombies(dt);

    // Mowers update
    this.updateMowers(dt);

    // Suns update (with TV-friendly auto-magnet after 2.8s!)
    this.updateSuns(dt);

    // VFX updates
    this.updateVfx(dt);

    // Clean dead zombies after collapse animation completes
    for (let i = this.zombies.length - 1; i >= 0; i--) {
      const z = this.zombies[i];
      if (!z.dying && z.hp <= 0) {
        this.beginZombieDeath(z);
      } else if (z.dying && z.deathTimer <= 0) {
        this.zombies.splice(i, 1);
      }
    }

    // Victory / Defeat checks
    if (
      this.waveIndex >= this.level.waves.length &&
      this.spawnQueue.length === 0 &&
      this.zombies.length === 0
    ) {
      this.triggerEndGame(true);
      return;
    }

    for (const z of this.zombies) {
      if (!z.dying && z.x < LAWN_LEFT - 115) {
        this.triggerEndGame(false);
        return;
      }
    }

    this.hudAccum += rawDt;
    if (this.hudAccum >= 0.1) {
      this.hudAccum = 0;
      this.syncHud();
    }
  }

  private updateWaves(dt: number): void {
    if (this.waveIndex < this.level.waves.length && this.spawnQueue.length === 0) {
      this.waveTimer -= dt;
      if (this.waveTimer <= 0) {
        const wave = this.level.waves[this.waveIndex];
        this.waveIndex += 1;

        if (wave.isBossWave) {
          this.bannerText = `⚠️ ${getMonsterName(this.monsterTheme, 'boss')}来袭！答对题召唤闪电破防！`;
          this.bannerAccent = '#FF725C';
          this.bannerTimer = 3.2;
          sound.playWave();
        } else if (wave.isHugeWave) {
          this.bannerText = '🚨 最后一大波怪物正在接近！';
          this.bannerAccent = '#FF6A57';
          this.bannerTimer = 2.8;
          sound.playWave();
        } else if (this.waveIndex === 1) {
          this.bannerText = '怪物来袭！答题赚阳光种植物吧！';
          this.bannerAccent = '#FFE047';
          this.bannerTimer = 2.4;
        }

        let offsetDelay = 0;
        const rows = [0, 1, 2, 3, 4];
        for (const group of wave.spawns) {
          for (let i = 0; i < group.count; i++) {
            const row =
              group.type === 'boss'
                ? 2
                : rows[Math.floor(Math.random() * rows.length)];
            this.spawnQueue.push({
              type: group.type,
              row,
              delay: offsetDelay,
            });
            offsetDelay += group.type === 'boss' ? 1.0 : 1.4 + Math.random() * 0.9;
          }
        }

        if (this.waveIndex < this.level.waves.length) {
          this.waveTimer = this.level.waves[this.waveIndex].delayAfterPrev + offsetDelay * 0.45;
        }
      }
    }

    for (let i = this.spawnQueue.length - 1; i >= 0; i--) {
      this.spawnQueue[i].delay -= dt;
      if (this.spawnQueue[i].delay <= 0) {
        const item = this.spawnQueue.splice(i, 1)[0];
        this.spawnZombie(item.type, item.row);
      }
    }
  }

  private spawnZombie(type: ZombieType, row: number): void {
    const def = ZOMBIE_CATALOG[type];
    const modeSpeedFactor = this.mode === 'relaxed' ? 0.86 : 1.0;
    const shieldHp = def.shieldHp ?? 0;
    this.zombies.push({
      id: this.nextId++,
      type,
      row,
      x: CANVAS_W - 40 + Math.random() * 55,
      y: LAWN_TOP + row * CELL_H + CELL_H * 0.56,
      hp: def.hp,
      maxHp: def.hp,
      armorHp: def.armorHp,
      maxArmorHp: def.armorHp,
      shieldHp,
      maxShieldHp: shieldHp,
      hasPole: Boolean(def.hasPole),
      vaultProgress: 0,
      vaultStartX: 0,
      vaultEndX: 0,
      enraged: false,
      bossSkillTimer: 9.5,
      bossWeaknessTimer: 0,
      bossSkillStep: 0,
      speed: def.speed * modeSpeedFactor,
      biteDps: def.biteDps,
      slowTimer: 0,
      freezeTimer: 0,
      hitFlash: 0,
      hitRecoil: 0,
      armLost: false,
      dying: false,
      deathTimer: 0,
      eating: false,
      animPhase: Math.random() * Math.PI * 2,
      summonTimer: 10,
      scale: def.scale ?? 1,
    });
  }

  private updatePlants(dt: number): void {
    for (let i = this.plants.length - 1; i >= 0; i--) {
      const p = this.plants[i];
      p.animPhase += dt * 3.4;
      if (p.recoil > 0) p.recoil = Math.max(0, p.recoil - dt * 6);
      if (p.ultGlowTimer > 0) p.ultGlowTimer = Math.max(0, p.ultGlowTimer - dt);

      if (p.type === 'cherrybomb') {
        p.fuseTimer -= dt;
        if (p.fuseTimer <= 0) {
          this.detonateCherry(p);
          this.plants.splice(i, 1);
        }
        continue;
      }

      if (p.type === 'jalapeno') {
        p.fuseTimer -= dt;
        if (p.fuseTimer <= 0) {
          this.detonateJalapeno(p);
          this.plants.splice(i, 1);
        }
        continue;
      }

      if (p.ultBurstRemaining > 0) {
        p.ultBurstTimer -= dt;
        if (p.ultBurstTimer <= 0) {
          p.ultBurstTimer = 0.055;
          p.ultBurstRemaining -= 1;
          p.recoil = 1;
          this.projectiles.push({
            id: this.nextId++,
            row: p.row,
            x: p.x + 36,
            y: p.y - 22 + (Math.random() - 0.5) * 10,
            vx: 620,
            damage: 34,
            isIce: false,
            isMega: true,
          });
          sound.playShoot();
        }
      }

      if (p.type === 'sunflower') {
        p.actionTimer -= dt;
        if (p.actionTimer <= 0) {
          p.actionTimer = 8.5;
          this.suns.push({
            id: this.nextId++,
            x: p.x + (Math.random() - 0.5) * 32,
            y: p.y - 36,
            targetY: p.y + 12,
            vy: 60,
            value: 25,
            age: 0,
            collecting: false,
          });
        }
        continue;
      }

      if (p.type === 'peashooter' || p.type === 'snowpea' || p.type === 'repeater') {
        p.actionTimer -= dt;
        if (p.actionTimer <= 0) {
          const hasTarget = this.zombies.some((z) => !z.dying && z.row === p.row && z.x >= p.x - 20);
          if (hasTarget) {
            p.actionTimer = p.type === 'snowpea' ? 1.55 : 1.45;
            p.recoil = 1;
            const isIce = p.type === 'snowpea';
            const dmg = isIce ? 26 : 28;
            this.projectiles.push({
              id: this.nextId++,
              row: p.row,
              x: p.x + 34,
              y: p.y - 22,
              vx: 490,
              damage: dmg,
              isIce,
              isMega: false,
            });
            if (p.type === 'repeater') {
              this.projectiles.push({
                id: this.nextId++,
                row: p.row,
                x: p.x + 8,
                y: p.y - 22,
                vx: 490,
                damage: dmg,
                isIce: false,
                isMega: false,
              });
            }
            sound.playShoot();
          } else {
            p.actionTimer = 0.2;
          }
        }
      }
    }
  }

  private detonateCherry(p: PlantEntity): void {
    sound.playExplosion();
    this.spawnBurst(p.x, p.y, '#FF4733', 32);
    this.spawnBurst(p.x, p.y, '#FFE047', 22);
    this.spawnFloatingText(p.x, p.y - 45, '💥 BOOM!', '#FFE047', 1.45);
    for (const z of this.zombies) {
      if (!z.dying && Math.abs(z.row - p.row) <= 1 && Math.abs(z.x - p.x) <= CELL_W * 1.7) {
        this.damageZombie(z, 1200, false, { bypassShield: true });
      }
    }
  }

  private detonateJalapeno(p: PlantEntity): void {
    sound.playExplosion();
    this.flameRows.push({ row: p.row, timer: 0.72, maxTimer: 0.72 });
    this.spawnFloatingText(p.x, p.y - 45, '🔥 整行清空！', '#FF9F40', 1.35);
    for (const z of this.zombies) {
      if (!z.dying && z.row === p.row) {
        z.freezeTimer = 0;
        z.slowTimer = 0;
        this.damageZombie(z, 1200, false, { bypassShield: true });
      }
    }
  }

  private updateProjectiles(dt: number): void {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const proj = this.projectiles[i];
      proj.x += proj.vx * dt;

      if (proj.x > CANVAS_W + 40) {
        this.projectiles.splice(i, 1);
        continue;
      }

      // Hit closest grounded zombie in row (skip mid-air vaulting monsters)
      let hitTarget: ZombieEntity | null = null;
      let minDist = Infinity;
      for (const z of this.zombies) {
        if (z.dying || z.row !== proj.row || z.hp <= 0) continue;
        if (z.vaultProgress > 0.15 && z.vaultProgress < 0.85) continue;
        const dist = Math.abs(z.x - proj.x);
        if (dist <= 38 * z.scale && dist < minDist) {
          minDist = dist;
          hitTarget = z;
        }
      }

      if (hitTarget) {
        const hadArmor = hitTarget.armorHp > 0;
        const hadShield = hitTarget.shieldHp > 0;
        this.damageZombie(hitTarget, proj.damage, proj.isIce, { isMega: proj.isMega });
        this.spawnBurst(
          proj.x,
          proj.y,
          proj.isIce ? '#A9ECFF' : proj.isMega ? '#FFE047' : '#8EF064',
          6
        );
        if (
          hadShield ||
          (hadArmor && (hitTarget.type === 'buckethead' || hitTarget.type === 'football'))
        ) {
          sound.playMetalHit();
        } else if (proj.isIce && !hadShield) {
          sound.playFreeze();
        } else {
          sound.playHit();
        }
        this.projectiles.splice(i, 1);
      }
    }
  }

  private damageZombie(
    z: ZombieEntity,
    amount: number,
    isIce: boolean,
    opts?: { bypassShield?: boolean; isMega?: boolean }
  ): void {
    if (z.dying) return;
    z.hitFlash = 0.12;
    z.hitRecoil = 1.0;
    let rem = amount;

    if (z.type === 'boss' && z.bossWeaknessTimer > 0) {
      rem *= 1.6;
    }

    const hadShieldBefore = z.shieldHp > 0;
    if (hadShieldBefore) {
      if (opts?.bypassShield) {
        z.shieldHp = 0;
        this.spawnDebris(z.x - 18, z.y - 25, 'shield', z.type);
        sound.playShieldBreak();
      } else {
        const shieldDmg = opts?.isMega ? rem * 1.5 : rem;
        const absorbed = Math.min(z.shieldHp, shieldDmg);
        z.shieldHp -= absorbed;
        rem = Math.max(0, shieldDmg - absorbed);
        if (z.shieldHp <= 0) {
          this.spawnDebris(z.x - 18, z.y - 25, 'shield', z.type);
          sound.playShieldBreak();
          this.spawnFloatingText(z.x, z.y - 68, '💥 护盾击碎！', '#7BEBFF', 1.05);
        }
      }
    }

    // Front shield blocks ice slow while active
    if (isIce && (!hadShieldBefore || opts?.bypassShield)) {
      z.slowTimer = Math.max(z.slowTimer, 4.0);
    }

    if (rem > 0 && z.armorHp > 0) {
      const absorbed = Math.min(z.armorHp, rem);
      z.armorHp -= absorbed;
      rem -= absorbed;
      if (z.armorHp <= 0) {
        if (z.type === 'conehead') {
          this.spawnDebris(z.x, z.y - 65, 'cone', z.type);
        } else if (z.type === 'buckethead') {
          this.spawnDebris(z.x, z.y - 65, 'bucket', z.type);
        } else if (z.type === 'newspaper' && !z.enraged) {
          z.enraged = true;
          const modeSpeedFactor = this.mode === 'relaxed' ? 0.86 : 1.0;
          z.speed = 44 * modeSpeedFactor;
          z.biteDps *= 1.3;
          this.spawnDebris(z.x - 24, z.y - 25, 'paper', z.type);
          this.spawnFloatingText(z.x, z.y - 72, '💢 暴走加速！', '#FF784F', 1.05);
        }
      }
    }
    if (rem > 0) {
      z.hp -= rem;
      if (!z.armLost && z.hp > 0 && z.hp <= z.maxHp * 0.5) {
        z.armLost = true;
        this.spawnDebris(z.x - 14, z.y - 10, 'arm', z.type);
        this.spawnBurst(z.x - 14, z.y - 10, '#8DB87A', 6);
      }
      if (z.hp <= 0 && !z.dying) {
        this.beginZombieDeath(z);
      }
    }
  }

  private beginZombieDeath(z: ZombieEntity): void {
    if (z.dying) return;
    z.hp = 0;
    z.dying = true;
    z.deathTimer = 0.85;
    z.eating = false;
    z.freezeTimer = 0;
    z.vaultProgress = 0;
    this.score += ZOMBIE_CATALOG[z.type].score;
    this.spawnDebris(z.x, z.y - 44 * z.scale, 'head', z.type);
    this.spawnBurst(z.x, z.y - 25, '#8BCF64', 12);
  }

  private updateZombies(dt: number): void {
    const modeSpeedFactor = this.mode === 'relaxed' ? 0.86 : 1.0;

    for (const z of this.zombies) {
      if (z.hitFlash > 0) z.hitFlash = Math.max(0, z.hitFlash - dt);
      if (z.hitRecoil > 0) z.hitRecoil = Math.max(0, z.hitRecoil - dt * 7);
      if (z.dying) {
        z.deathTimer = Math.max(0, z.deathTimer - dt);
        continue;
      }
      if (z.slowTimer > 0) z.slowTimer = Math.max(0, z.slowTimer - dt);
      if (z.bossWeaknessTimer > 0) z.bossWeaknessTimer = Math.max(0, z.bossWeaknessTimer - dt);
      if (z.freezeTimer > 0) {
        z.freezeTimer = Math.max(0, z.freezeTimer - dt);
        continue;
      }

      z.animPhase += dt * (z.slowTimer > 0 ? 2.5 : z.enraged ? 6.5 : 4.5);

      // Pole vaulter mid-air jump animation
      if (z.type === 'polevaulter' && z.vaultProgress > 0) {
        z.vaultProgress += dt / 0.55;
        const t = Math.min(1, z.vaultProgress);
        z.x = z.vaultStartX + (z.vaultEndX - z.vaultStartX) * t;
        z.eating = false;
        if (z.vaultProgress >= 1) {
          z.vaultProgress = 0;
          z.hasPole = false;
          z.speed = 25 * modeSpeedFactor;
          this.spawnDebris(z.x + 12, z.y - 30, 'pole');
        }
        continue;
      }

      // Boss alternating skills every 9.5s
      if (z.type === 'boss') {
        z.bossSkillTimer -= dt;
        if (z.bossSkillTimer <= 0) {
          z.bossSkillTimer = 9.5;
          const step = z.bossSkillStep++;
          if (step % 2 === 0) {
            if (this.zombies.length < 11) {
              const r1 = (z.row + GRID_ROWS - 1) % GRID_ROWS;
              const r2 = (z.row + 1) % GRID_ROWS;
              const types: ZombieType[] = ['normal', 'conehead', 'polevaulter'];
              this.spawnZombie(types[Math.floor(Math.random() * types.length)], r1);
              this.spawnZombie(types[Math.floor(Math.random() * types.length)], r2);
              sound.playBossSkill();
              this.spawnFloatingText(z.x, z.y - 110, '👑 Boss 召唤援军！', '#F472B6', 1.2);
            }
          } else {
            const rowPlants = this.plants.filter((p) => p.row === z.row);
            if (rowPlants.length > 0) {
              rowPlants.sort((a, b) => b.col - a.col);
              const targetPlant = rowPlants[0];
              let slamDmg = 120;
              if (targetPlant.armorHp > 0) {
                const abs = Math.min(targetPlant.armorHp, slamDmg);
                targetPlant.armorHp -= abs;
                slamDmg -= abs;
              }
              targetPlant.hp -= slamDmg;
              this.spawnBurst(targetPlant.x, targetPlant.y, '#FB7185', 14);
              if (targetPlant.hp <= 0) {
                const idx = this.plants.indexOf(targetPlant);
                if (idx !== -1) this.plants.splice(idx, 1);
              }
              sound.playBossSkill();
              this.spawnFloatingText(z.x, z.y - 110, '💢 Boss 震地冲击！', '#FB7185', 1.2);
            }
          }
        }
      }

      // Pole vaulter triggers jump on approaching front plant
      if (z.type === 'polevaulter' && z.hasPole) {
        const frontPlant = this.plants.find(
          (p) => p.row === z.row && z.x >= p.x + 22 && z.x <= p.x + 82
        );
        if (frontPlant) {
          if (frontPlant.type === 'wallnut' && frontPlant.armorHp > 0) {
            z.hasPole = false;
            z.speed = 24 * modeSpeedFactor;
            this.spawnDebris(z.x, z.y - 35, 'pole');
            this.damageZombie(z, 60, false);
            this.spawnFloatingText(
              frontPlant.x,
              frontPlant.y - 52,
              '🛡️ 钢铁坚果挡住了跃迁！',
              '#93C5FD',
              1.05
            );
            sound.playMetalHit();
          } else {
            z.vaultProgress = 0.001;
            z.vaultStartX = z.x;
            z.vaultEndX = Math.max(LAWN_LEFT + 35, frontPlant.x - 68);
            z.eating = false;
            sound.playJump();
            this.spawnFloatingText(z.x, z.y - 72, '🦘 跳过前排！', '#FFE047', 1.0);
            continue;
          }
        }
      }

      // Check plant in front
      const blockingPlant = this.plants.find(
        (p) => p.row === z.row && z.x >= p.x - 10 && z.x <= p.x + 56
      );

      if (blockingPlant) {
        z.eating = true;
        let biteDmg = z.biteDps * dt;
        if (blockingPlant.armorHp > 0) {
          const abs = Math.min(blockingPlant.armorHp, biteDmg);
          blockingPlant.armorHp -= abs;
          biteDmg -= abs;
        }
        blockingPlant.hp -= biteDmg;
        if (blockingPlant.hp <= 0) {
          const idx = this.plants.indexOf(blockingPlant);
          if (idx !== -1) this.plants.splice(idx, 1);
          this.spawnBurst(blockingPlant.x, blockingPlant.y, '#7AC952', 10);
        }
      } else {
        z.eating = false;
        const speedMul = z.slowTimer > 0 ? 0.55 : 1.0;
        z.x -= z.speed * speedMul * dt;
      }

      // Trigger row lawn mower if zombie crosses porch border
      if (z.x <= LAWN_LEFT - 18) {
        const mower = this.mowers[z.row];
        if (mower && mower.state === 'idle') {
          mower.state = 'active';
          sound.playMower();
          this.spawnFloatingText(mower.x + 60, mower.y - 30, '🚜 小推车出动！', '#FF784F', 1.2);
        }
      }
    }
  }

  private updateMowers(dt: number): void {
    for (const m of this.mowers) {
      if (m.state !== 'active') continue;
      m.x += 720 * dt;
      for (const z of this.zombies) {
        if (!z.dying && z.row === m.row && Math.abs(z.x - m.x) <= 68) {
          if (z.type === 'boss') {
            this.damageZombie(z, 650, false, { bypassShield: true });
          } else {
            this.beginZombieDeath(z);
          }
        }
      }
      if (m.x > CANVAS_W + 80) {
        m.state = 'spent';
      }
    }
  }

  private updateSuns(dt: number): void {
    const hudSunX = 130;
    const hudSunY = 72;

    for (let i = this.suns.length - 1; i >= 0; i--) {
      const s = this.suns[i];
      s.age += dt;
      if (!s.collecting) {
        if (s.y < s.targetY) {
          s.y = Math.min(s.targetY, s.y + s.vy * dt);
        }
        if (s.age >= 2.8) {
          this.collectSun(s);
        }
      } else {
        const dx = hudSunX - s.x;
        const dy = hudSunY - s.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 42) {
          this.suns.splice(i, 1);
          continue;
        }
        const speed = 1350;
        s.x += (dx / dist) * speed * dt;
        s.y += (dy / dist) * speed * dt;
      }
    }
  }

  private updateVfx(dt: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.life -= dt;
      if (pt.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 280 * dt;
      pt.alpha = Math.max(0, pt.life / pt.maxLife);
    }

    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.life -= dt;
      if (ft.life <= 0) {
        this.floatingTexts.splice(i, 1);
        continue;
      }
      ft.y -= 42 * dt;
    }

    for (let i = this.flameRows.length - 1; i >= 0; i--) {
      this.flameRows[i].timer -= dt;
      if (this.flameRows[i].timer <= 0) {
        this.flameRows.splice(i, 1);
      }
    }

    for (let i = this.lightningBolts.length - 1; i >= 0; i--) {
      this.lightningBolts[i].timer -= dt;
      if (this.lightningBolts[i].timer <= 0) {
        this.lightningBolts.splice(i, 1);
      }
    }

    for (let i = this.debris.length - 1; i >= 0; i--) {
      const d = this.debris[i];
      d.life -= dt;
      if (d.life <= 0) {
        this.debris.splice(i, 1);
        continue;
      }
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.vy += 420 * dt;
      d.rot += d.vrot * dt;
    }
  }

  private spawnDebris(x: number, y: number, kind: DebrisKind, zType?: ZombieType): void {
    const life = kind === 'head' ? 0.9 : 0.85;
    this.debris.push({
      x,
      y,
      vx: (kind === 'head' ? 90 : 75) + Math.random() * 65,
      vy: (kind === 'head' ? -260 : -220) - Math.random() * 90,
      rot: 0,
      vrot: (Math.random() < 0.5 ? -1 : 1) * (5 + Math.random() * 5),
      kind,
      theme: this.monsterTheme,
      zType,
      life,
      maxLife: life,
    });
  }

  private spawnBurst(x: number, y: number, color: string, count: number): void {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 70 + Math.random() * 210;
      const life = 0.35 + Math.random() * 0.35;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 80,
        size: 5 + Math.random() * 7,
        color,
        alpha: 1,
        life,
        maxLife: life,
      });
    }
  }

  private spawnFloatingText(
    x: number,
    y: number,
    text: string,
    color: string,
    scale = 1
  ): void {
    this.floatingTexts.push({
      x,
      y,
      text,
      color,
      life: 1.35,
      maxLife: 1.35,
      scale,
    });
  }

  private triggerEndGame(victory: boolean): void {
    this.status = victory ? 'victory' : 'defeat';
    if (victory) {
      sound.playVictory();
    } else {
      sound.playDefeat();
    }

    const intactMowers = this.mowers.filter((m) => m.state === 'idle').length;
    const stars = !victory ? 0 : intactMowers >= 5 ? 3 : intactMowers >= 3 ? 2 : 1;

    this.syncHud();
    this.callbacks.onGameOver({
      victory,
      stars,
      answeredCount: this.answeredCount,
      correctCount: this.correctCount,
      bestStreak: this.bestStreak,
      sessionWrongIds: [...this.sessionWrongIds],
      score: this.score + intactMowers * 100,
    });
  }
}

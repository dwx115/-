export type Grade = 1 | 2 | 3 | 4 | 5 | 6;
export type CoreSubject = 'english' | 'math' | 'chinese';
export type Subject = CoreSubject | 'mixed';
export type Semester = 'all' | 1 | 2;
export type GameMode = 'relaxed' | 'classic';

export interface Question {
  id: string;
  subject: CoreSubject;
  grade: Grade;
  semester: 1 | 2;
  textbook: string;
  unit: string;
  prompt: string;
  speakText?: string;
  options: [string, string, string, string];
  answerIndex: 0 | 1 | 2 | 3;
  explanation: string;
  difficulty?: 1 | 2 | 3;
}

export type PlantType =
  | 'sunflower'
  | 'peashooter'
  | 'wallnut'
  | 'snowpea'
  | 'repeater'
  | 'cherrybomb'
  | 'jalapeno';

export type MonsterTheme = 'classic' | 'campus' | 'mecha';

export type ZombieType =
  | 'normal'
  | 'conehead'
  | 'buckethead'
  | 'newspaper'
  | 'polevaulter'
  | 'screendoor'
  | 'football'
  | 'boss';

export type LevelTheme = 'day' | 'afternoon' | 'sunset' | 'night' | 'boss';

export interface PlantCatalogItem {
  type: PlantType;
  name: string;
  cost: number;
  cooldown: number;
  maxHp: number;
  description: string;
  ultDescription: string;
  color: string;
  accentColor: string;
}

export interface ZombieCatalogItem {
  type: ZombieType;
  name: string;
  hp: number;
  armorHp: number;
  shieldHp?: number;
  hasPole?: boolean;
  speed: number;
  biteDps: number;
  score: number;
  scale?: number;
}

export interface WaveDef {
  delayAfterPrev: number;
  isHugeWave?: boolean;
  isBossWave?: boolean;
  spawns: Array<{ type: ZombieType; count: number }>;
}

export interface LevelConfig {
  id: number;
  name: string;
  subtitle: string;
  theme: LevelTheme;
  skyDropInterval: number;
  waves: WaveDef[];
}

export interface WrongRecord {
  question: Question;
  lastWrongIndex: number;
  wrongCount: number;
  masteredCount: number;
  updatedAt: number;
}

export interface SubjectStats {
  answered: number;
  correct: number;
  bestStreak: number;
}

export interface StatsData {
  english: SubjectStats;
  math: SubjectStats;
  chinese: SubjectStats;
  totalWins: number;
}

export interface UserSettings {
  bgmEnabled: boolean;
  sfxEnabled: boolean;
  ttsEnabled: boolean;
}

export interface LevelProgress {
  stars: number;
}

export interface SaveData {
  grade: Grade;
  subject: Subject;
  semester: Semester;
  mode: GameMode;
  monsterTheme: MonsterTheme;
  levelId: number;
  levelStars: Record<string, number>;
  stats: StatsData;
  wrongBook: Record<string, WrongRecord>;
  settings: UserSettings;
}

export type TvKeyAction =
  | 'up'
  | 'down'
  | 'left'
  | 'right'
  | 'ok'
  | 'back'
  | 'menu'
  | 'quiz'
  | 'ult'
  | 'shovel'
  | 'digit1'
  | 'digit2'
  | 'digit3'
  | 'digit4'
  | 'digit5'
  | 'digit6'
  | 'digit7';

export interface PendingPlantRequest {
  type: PlantType;
  row: number;
  col: number;
}

export interface QuizRequest {
  reason: 'manual' | 'plant_shortage' | 'plant_food_bonus';
  pendingPlant?: PendingPlantRequest;
  rewardSun: number;
}

export interface HudSnapshot {
  sun: number;
  plantFood: number;
  cooldowns: Record<PlantType, number>;
  selectedPlant: PlantType;
  shovelMode: boolean;
  focusZone: 'hud' | 'lawn';
  hudFocusIndex: number;
  cursorRow: number;
  cursorCol: number;
  waveIndex: number;
  totalWaves: number;
  progress: number;
  streak: number;
  bestStreak: number;
  answeredCount: number;
  correctCount: number;
  score: number;
  bossHp: number;
  bossMaxHp: number;
  bossWeaknessTimer: number;
  paused: boolean;
  status: 'intro' | 'playing' | 'victory' | 'defeat';
}

export interface GameOverSummary {
  victory: boolean;
  stars: number;
  answeredCount: number;
  correctCount: number;
  bestStreak: number;
  sessionWrongIds: string[];
  score: number;
}

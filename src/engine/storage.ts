import type {
  CoreSubject,
  GameMode,
  Grade,
  MonsterTheme,
  Question,
  SaveData,
  Semester,
  StatsData,
  Subject,
  UserSettings,
  WrongRecord,
} from '../types';

const STORAGE_KEY = 'pvz_study_tv_v1';

function createDefaultStats(): StatsData {
  return {
    english: { answered: 0, correct: 0, bestStreak: 0 },
    math: { answered: 0, correct: 0, bestStreak: 0 },
    chinese: { answered: 0, correct: 0, bestStreak: 0 },
    totalWins: 0,
  };
}

export function createDefaultSaveData(): SaveData {
  return {
    grade: 3,
    subject: 'english',
    semester: 'all',
    mode: 'relaxed',
    monsterTheme: 'classic',
    levelId: 1,
    levelStars: {},
    stats: createDefaultStats(),
    wrongBook: {},
    settings: {
      bgmEnabled: true,
      sfxEnabled: true,
      ttsEnabled: true,
    },
  };
}

export function loadSaveData(): SaveData {
  const fallback = createDefaultSaveData();
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return fallback;
    }
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<SaveData>;

    const grade = ([1, 2, 3, 4, 5, 6].includes(Number(parsed.grade))
      ? Number(parsed.grade)
      : fallback.grade) as Grade;

    const validSubjects: Subject[] = ['english', 'math', 'chinese', 'mixed'];
    const subject = validSubjects.includes(parsed.subject as Subject)
      ? (parsed.subject as Subject)
      : fallback.subject;

    const semester: Semester =
      parsed.semester === 1 || parsed.semester === 2 || parsed.semester === 'all'
        ? parsed.semester
        : fallback.semester;

    const mode: GameMode =
      parsed.mode === 'relaxed' || parsed.mode === 'classic'
        ? parsed.mode
        : fallback.mode;

    const validMonsterThemes: MonsterTheme[] = ['classic', 'campus', 'mecha'];
    const monsterTheme: MonsterTheme = validMonsterThemes.includes(parsed.monsterTheme as MonsterTheme)
      ? (parsed.monsterTheme as MonsterTheme)
      : fallback.monsterTheme;

    const levelId =
      typeof parsed.levelId === 'number' && parsed.levelId >= 1 && parsed.levelId <= 5
        ? parsed.levelId
        : fallback.levelId;

    const stats = createDefaultStats();
    if (parsed.stats) {
      (['english', 'math', 'chinese'] as CoreSubject[]).forEach((sub) => {
        const s = parsed.stats?.[sub];
        if (s) {
          stats[sub] = {
            answered: Number(s.answered) || 0,
            correct: Number(s.correct) || 0,
            bestStreak: Number(s.bestStreak) || 0,
          };
        }
      });
      stats.totalWins = Number(parsed.stats.totalWins) || 0;
    }

    const settings: UserSettings = {
      bgmEnabled: parsed.settings?.bgmEnabled ?? true,
      sfxEnabled: parsed.settings?.sfxEnabled ?? true,
      ttsEnabled: parsed.settings?.ttsEnabled ?? true,
    };

    const rawWrongBook =
      parsed.wrongBook && typeof parsed.wrongBook === 'object' ? parsed.wrongBook : {};
    const filteredWrongBook: Record<string, WrongRecord> = {};
    for (const [qId, rec] of Object.entries(rawWrongBook)) {
      if (
        rec &&
        rec.question &&
        typeof rec.question.textbook === 'string' &&
        rec.question.textbook.includes('2026')
      ) {
        filteredWrongBook[qId] = rec;
      }
    }

    return {
      grade,
      subject,
      semester,
      mode,
      monsterTheme,
      levelId,
      levelStars: parsed.levelStars && typeof parsed.levelStars === 'object' ? parsed.levelStars : {},
      stats,
      wrongBook: filteredWrongBook,
      settings,
    };
  } catch {
    return fallback;
  }
}

export function persistSaveData(data: SaveData): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    }
  } catch {
    // Ignore quota or private-mode errors safely
  }
}

export function getLevelStarsKey(grade: Grade, subject: Subject, levelId: number): string {
  return `${grade}_${subject}_${levelId}`;
}

export function recordQuizResultInSave(
  prev: SaveData,
  question: Question,
  selectedIndex: number,
  isCorrect: boolean,
  currentStreak: number
): SaveData {
  const nextStats: StatsData = {
    ...prev.stats,
    [question.subject]: {
      answered: prev.stats[question.subject].answered + 1,
      correct: prev.stats[question.subject].correct + (isCorrect ? 1 : 0),
      bestStreak: Math.max(prev.stats[question.subject].bestStreak, currentStreak),
    },
  };

  const nextWrongBook: Record<string, WrongRecord> = { ...prev.wrongBook };
  const existing = nextWrongBook[question.id];

  if (!isCorrect) {
    nextWrongBook[question.id] = {
      question,
      lastWrongIndex: selectedIndex,
      wrongCount: (existing?.wrongCount ?? 0) + 1,
      masteredCount: 0,
      updatedAt: Date.now(),
    };
  } else if (existing) {
    const newMastered = existing.masteredCount + 1;
    if (newMastered >= 2) {
      delete nextWrongBook[question.id];
    } else {
      nextWrongBook[question.id] = {
        ...existing,
        masteredCount: newMastered,
        updatedAt: Date.now(),
      };
    }
  }

  return {
    ...prev,
    stats: nextStats,
    wrongBook: nextWrongBook,
  };
}

export function recordLevelVictoryInSave(
  prev: SaveData,
  grade: Grade,
  subject: Subject,
  levelId: number,
  stars: number
): SaveData {
  const key = getLevelStarsKey(grade, subject, levelId);
  const bestStars = Math.max(prev.levelStars[key] ?? 0, stars);
  return {
    ...prev,
    levelStars: {
      ...prev.levelStars,
      [key]: bestStars,
    },
    stats: {
      ...prev.stats,
      totalWins: prev.stats.totalWins + 1,
    },
  };
}

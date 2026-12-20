import { CHINESE_BANK } from '../data/chineseBank';
import { ENGLISH_BANK } from '../data/englishBank';
import { generateMathQuestion, MATH_CURATED_BANK } from '../data/mathBank';
import type { CoreSubject, Grade, Question, Semester, Subject, WrongRecord } from '../types';

export interface PickQuestionParams {
  grade: Grade;
  subject: Subject;
  semester: Semester;
  recentIds: string[];
  wrongBook: Record<string, WrongRecord>;
  wrongOnlyMode?: boolean;
  mixedTurnIndex?: number;
}

function shuffleQuestionOptions(q: Question): Question {
  const indexed = q.options.map((text, idx) => ({
    text,
    isAnswer: idx === q.answerIndex,
  }));
  for (let i = indexed.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [indexed[i], indexed[j]] = [indexed[j], indexed[i]];
  }
  const newAnswerIdx = indexed.findIndex((item) => item.isAnswer) as 0 | 1 | 2 | 3;
  return {
    ...q,
    options: [indexed[0].text, indexed[1].text, indexed[2].text, indexed[3].text],
    answerIndex: newAnswerIdx,
  };
}

function resolveSemester(semester: Semester): 1 | 2 {
  if (semester === 1 || semester === 2) return semester;
  return Math.random() < 0.5 ? 1 : 2;
}

const CORE_SUBJECTS: CoreSubject[] = ['english', 'math', 'chinese'];

export function pickQuestion(params: PickQuestionParams): {
  question: Question;
  fromWrongBook: boolean;
  resolvedSubject: CoreSubject;
} {
  const { grade, subject, semester, recentIds, wrongBook, wrongOnlyMode, mixedTurnIndex } = params;
  const recentSet = new Set(recentIds);

  if (wrongOnlyMode) {
    const wrongEntries = Object.values(wrongBook).filter((rec) => {
      if (subject !== 'mixed' && rec.question.subject !== subject) return false;
      return true;
    });
    const pool = wrongEntries.length > 0 ? wrongEntries : Object.values(wrongBook);
    if (pool.length > 0) {
      const fresh = pool.filter((r) => !recentSet.has(r.question.id));
      const candidates = fresh.length > 0 ? fresh : pool;
      const chosen = candidates[Math.floor(Math.random() * candidates.length)];
      return {
        question: shuffleQuestionOptions(chosen.question),
        fromWrongBook: true,
        resolvedSubject: chosen.question.subject,
      };
    }
  }

  let targetSubject: CoreSubject;
  if (subject === 'mixed') {
    const idx = (mixedTurnIndex ?? Math.floor(Math.random() * 3)) % CORE_SUBJECTS.length;
    targetSubject = CORE_SUBJECTS[idx];
  } else {
    targetSubject = subject;
  }

  if (targetSubject === 'math') {
    const curatedPool = MATH_CURATED_BANK.filter(
      (q) => q.grade === grade && (semester === 'all' || q.semester === semester)
    );
    const freshCurated = curatedPool.filter((q) => !recentSet.has(q.id));
    // ~60% procedural dynamic questions, ~40% curated BNUP concept/word questions
    const useProcedural = freshCurated.length === 0 || Math.random() < 0.6;
    if (useProcedural) {
      const sem = resolveSemester(semester);
      return {
        question: generateMathQuestion(grade, sem),
        fromWrongBook: false,
        resolvedSubject: 'math',
      };
    }
    const chosen = freshCurated[Math.floor(Math.random() * freshCurated.length)];
    return {
      question: shuffleQuestionOptions(chosen),
      fromWrongBook: false,
      resolvedSubject: 'math',
    };
  }

  const staticBank = targetSubject === 'english' ? ENGLISH_BANK : CHINESE_BANK;
  const gradePool = staticBank.filter(
    (q) => q.grade === grade && (semester === 'all' || q.semester === semester)
  );
  const effectivePool = gradePool.length > 0 ? gradePool : staticBank;
  const freshPool = effectivePool.filter((q) => !recentSet.has(q.id));
  const finalPool = freshPool.length > 0 ? freshPool : effectivePool;
  const chosen = finalPool[Math.floor(Math.random() * finalPool.length)];

  return {
    question: shuffleQuestionOptions(chosen),
    fromWrongBook: false,
    resolvedSubject: targetSubject,
  };
}

export function getSubjectLabel(subject: Subject): string {
  switch (subject) {
    case 'english':
      return '英语 · 外研版(2026)';
    case 'math':
      return '数学 · 北师大版(2026)';
    case 'chinese':
      return '语文 · 人教版(2026)';
    case 'mixed':
      return '全科综合(2026版)';
  }
}

export function getGradeLabel(grade: Grade): string {
  const names = ['', '一年级', '二年级', '三年级', '四年级', '五年级', '六年级'];
  return names[grade] || `${grade}年级`;
}

export function getTextbookSummary(grade: Grade): string {
  const enEd = grade <= 2 ? '英语外研(一起)' : '英语外研(三起)';
  return `2026新版教材：${enEd}  |  数学北师大版  |  语文统编人教版`;
}

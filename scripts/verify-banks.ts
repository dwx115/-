function assertOk(cond: unknown, msg: string): asserts cond {
  if (!cond) throw new Error(`Assertion failed: ${msg}`);
}

function assertEqual<T>(actual: T, expected: T, msg: string): void {
  if (actual !== expected) {
    throw new Error(`Assertion failed: ${msg} (got ${String(actual)}, expected ${String(expected)})`);
  }
}

import { CHINESE_BANK } from '../src/data/chineseBank';
import { ENGLISH_BANK } from '../src/data/englishBank';
import { generateMathQuestion, MATH_CURATED_BANK } from '../src/data/mathBank';
import { pickQuestion } from '../src/engine/questionEngine';
import type { Grade, Question, WrongRecord } from '../src/types';

function assertQuestionValid(q: Question, label: string): void {
  assertOk(q.id && q.id.trim().length > 0, `${label}: empty id`);
  assertOk(q.prompt && q.prompt.trim().length > 0, `${label}: empty prompt`);
  assertOk(q.explanation && q.explanation.trim().length > 0, `${label}: empty explanation`);
  assertOk(q.textbook && q.textbook.trim().length > 0, `${label}: empty textbook`);
  assertOk(q.textbook.includes('2026'), `${label}: textbook "${q.textbook}" missing 2026 edition tag`);
  assertOk(q.unit && q.unit.trim().length > 0, `${label}: empty unit`);
  assertEqual(q.options.length, 4, `${label}: expected 4 options`);
  assertOk([0, 1, 2, 3].includes(q.answerIndex), `${label}: invalid answerIndex ${q.answerIndex}`);

  const texts = [q.prompt, q.explanation, ...q.options];
  for (const t of texts) {
    assertOk(!/NaN|undefined|null|Infinity/.test(t), `${label}: bad token in "${t}"`);
  }

  if (q.subject === 'english') {
    assertOk(Boolean(q.speakText && q.speakText.trim().length > 0), `${label}: missing speakText`);
    assertOk(q.unit.startsWith('Unit '), `${label}: unit "${q.unit}" should use 2026 Unit structure`);
    assertOk(!q.unit.includes('Module '), `${label}: unit "${q.unit}" contains legacy Module`);
  }

  if (q.subject === 'chinese') {
    const legacyTexts = ['走月亮', '呼风唤雨的世纪', '蝴蝶的家', '梅兰芳蓄须'];
    const allCnText = [q.unit, q.prompt, q.explanation, ...q.options].join(' ');
    for (const legacy of legacyTexts) {
      assertOk(!allCnText.includes(legacy), `${label}: contains removed legacy text "${legacy}"`);
    }
  }

  if (q.subject === 'math') {
    const staleYears = ['2022年', '2023年'];
    const allMathText = [q.unit, q.prompt, q.explanation, ...q.options].join(' ');
    for (const stale of staleYears) {
      assertOk(!allMathText.includes(stale), `${label}: contains stale year "${stale}"`);
    }
  }

  const trimmedOpts = q.options.map((o) => o.trim());
  for (const opt of trimmedOpts) {
    assertOk(opt.length > 0, `${label}: empty option`);
  }
  const uniqueOpts = new Set(trimmedOpts);
  assertEqual(uniqueOpts.size, 4, `${label}: duplicate options in ${JSON.stringify(q.options)}`);
}

function checkUniqueIds(bank: Question[], name: string): void {
  const seen = new Set<string>();
  for (const q of bank) {
    assertOk(!seen.has(q.id), `${name}: duplicate question id ${q.id}`);
    seen.add(q.id);
    assertQuestionValid(q, `${name}:${q.id}`);
  }
}

checkUniqueIds(ENGLISH_BANK, 'ENGLISH_BANK');
checkUniqueIds(CHINESE_BANK, 'CHINESE_BANK');
checkUniqueIds(MATH_CURATED_BANK, 'MATH_CURATED_BANK');

const grades: Grade[] = [1, 2, 3, 4, 5, 6];
const semesters: Array<1 | 2> = [1, 2];

let generatedCount = 0;

for (const grade of grades) {
  for (const sem of semesters) {
    const enList = ENGLISH_BANK.filter((q) => q.grade === grade && q.semester === sem);
    const cnList = CHINESE_BANK.filter((q) => q.grade === grade && q.semester === sem);
    const maList = MATH_CURATED_BANK.filter((q) => q.grade === grade && q.semester === sem);

    assertOk(
      enList.length >= 12,
      `English G${grade}S${sem} has only ${enList.length} questions (expected >= 12)`
    );
    assertOk(
      cnList.length >= 12,
      `Chinese G${grade}S${sem} has only ${cnList.length} questions (expected >= 12)`
    );
    assertOk(
      maList.length >= 6,
      `Math curated G${grade}S${sem} has only ${maList.length} questions (expected >= 6)`
    );

    for (let i = 0; i < 50; i++) {
      const gq = generateMathQuestion(grade, sem);
      assertQuestionValid(gq, `MathGen G${grade}S${sem} #${i}`);
      generatedCount++;
    }
  }
}

// Verify pickQuestion across all modes
const sampleWrong: Record<string, WrongRecord> = {
  [ENGLISH_BANK[0].id]: {
    question: ENGLISH_BANK[0],
    lastWrongIndex: (ENGLISH_BANK[0].answerIndex + 1) % 4,
    wrongCount: 1,
    masteredCount: 0,
    updatedAt: Date.now(),
  },
};

for (const grade of grades) {
  for (const subject of ['english', 'math', 'chinese', 'mixed'] as const) {
    for (const semester of ['all', 1, 2] as const) {
      const res = pickQuestion({
        grade,
        subject,
        semester,
        recentIds: [],
        wrongBook: sampleWrong,
        wrongOnlyMode: false,
        mixedTurnIndex: 1,
      });
      assertQuestionValid(res.question, `pickQuestion G${grade} ${subject} S${semester}`);
    }
  }
}

const wrongRes = pickQuestion({
  grade: 3,
  subject: 'mixed',
  semester: 'all',
  recentIds: [],
  wrongBook: sampleWrong,
  wrongOnlyMode: true,
});
assertEqual(wrongRes.fromWrongBook, true, 'wrongOnlyMode flag');
assertQuestionValid(wrongRes.question, 'pickQuestion wrongOnlyMode');

// Verify key 2026 new-edition Chinese & Math content milestones exist
const allCnDump = CHINESE_BANK.map((q) => `${q.unit} ${q.prompt}`).join('\n');
for (const keyword of ['繁星', '长城', '航天员写给孩子的信', '南仁东', '蛟龙']) {
  assertOk(allCnDump.includes(keyword), `CHINESE_BANK missing 2026 milestone keyword: ${keyword}`);
}

const allMaDump = MATH_CURATED_BANK.map((q) => `${q.unit} ${q.prompt}`).join('\n');
for (const keyword of ['介绍我的教室', '欢乐购物街', '曹冲称象', '年月日的秘密']) {
  assertOk(allMaDump.includes(keyword), `MATH_CURATED_BANK missing 2026 milestone keyword: ${keyword}`);
}

console.log(
  `✅ 2026 Edition Verified successfully: EN=${ENGLISH_BANK.length}, CN=${CHINESE_BANK.length}, MA_CURATED=${MATH_CURATED_BANK.length}, MA_GEN=${generatedCount}`
);

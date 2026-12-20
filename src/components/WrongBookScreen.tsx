import React, { useEffect, useMemo, useRef, useState } from 'react';
import { registerTvKeyHandler } from '../engine/tvInput';
import { sound } from '../game/sound';
import type { SaveData, Subject } from '../types';

interface WrongBookScreenProps {
  save: SaveData;
  onRemoveRecord: (questionId: string) => void;
  onStartWrongTraining: (filterSubject: Subject) => void;
  onBackHome: () => void;
}

const FILTERS: Array<{ id: Subject; label: string }> = [
  { id: 'mixed', label: '全部错题' },
  { id: 'english', label: '英语 · 外研2026版' },
  { id: 'math', label: '数学 · 北师大2026版' },
  { id: 'chinese', label: '语文 · 人教2026版' },
];

const LETTERS = ['A', 'B', 'C', 'D'];

export const WrongBookScreen: React.FC<WrongBookScreenProps> = ({
  save,
  onRemoveRecord,
  onStartWrongTraining,
  onBackHome,
}) => {
  const [filter, setFilter] = useState<Subject>('mixed');
  const [zone, setZone] = useState<'sidebar' | 'list'>('sidebar');
  const [sideIdx, setSideIdx] = useState<number>(0);
  const [listIdx, setListIdx] = useState<number>(0);
  const itemRefs = useRef<Array<HTMLDivElement | null>>([]);

  const records = useMemo(() => {
    return Object.values(save.wrongBook)
      .filter((r) => filter === 'mixed' || r.question.subject === filter)
      .sort((a, b) => b.updatedAt - a.updatedAt);
  }, [save.wrongBook, filter]);

  useEffect(() => {
    if (listIdx >= records.length) {
      setListIdx(Math.max(0, records.length - 1));
    }
  }, [records.length, listIdx]);

  useEffect(() => {
    if (zone === 'list' && itemRefs.current[listIdx]) {
      itemRefs.current[listIdx]?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }, [zone, listIdx]);

  // sidebar items: 0..3 filters, 4 start wrong training, 5 back home
  const sideTotal = 6;

  useEffect(() => {
    return registerTvKeyHandler((action) => {
      if (action === 'back') {
        sound.playConfirm();
        onBackHome();
        return true;
      }

      if (zone === 'sidebar') {
        if (action === 'up') {
          setSideIdx((i) => (i + sideTotal - 1) % sideTotal);
          sound.playFocus();
          return true;
        }
        if (action === 'down') {
          setSideIdx((i) => (i + 1) % sideTotal);
          sound.playFocus();
          return true;
        }
        if (action === 'right' && records.length > 0) {
          setZone('list');
          sound.playFocus();
          return true;
        }
        if (action === 'ok') {
          sound.playConfirm();
          if (sideIdx < 4) {
            setFilter(FILTERS[sideIdx].id);
            setListIdx(0);
          } else if (sideIdx === 4) {
            if (records.length > 0) {
              onStartWrongTraining(filter);
            }
          } else {
            onBackHome();
          }
          return true;
        }
      } else {
        // zone === 'list'
        if (action === 'left') {
          setZone('sidebar');
          sound.playFocus();
          return true;
        }
        if (action === 'up') {
          setListIdx((i) => Math.max(0, i - 1));
          sound.playFocus();
          return true;
        }
        if (action === 'down') {
          setListIdx((i) => Math.min(Math.max(0, records.length - 1), i + 1));
          sound.playFocus();
          return true;
        }
        if (action === 'ok' && records[listIdx]) {
          sound.playConfirm();
          onRemoveRecord(records[listIdx].question.id);
          return true;
        }
      }
      return true;
    });
  }, [zone, sideIdx, listIdx, records, filter, onBackHome, onRemoveRecord, onStartWrongTraining]);

  const totalCount = Object.keys(save.wrongBook).length;

  return (
    <div className="tv-safe-frame home-bg">
      <header className="home-header">
        <div className="home-title-wrap">
          <div className="home-logo-badge">📓</div>
          <div>
            <div className="home-title">错题本 & 学习档案</div>
            <div className="home-subtitle">
              每道错题在游戏里再答对 2 次就会自动毕业移除！目前共有 {totalCount} 道待巩固题
            </div>
          </div>
        </div>
        <div className="home-edition-pill">
          方向键切换条目 · 确认键可手动标记已掌握
        </div>
      </header>

      <div className="wrongbook-grid">
        <aside className="wrong-sidebar">
          <div className="summary-title">按学科筛选</div>
          {FILTERS.map((f, idx) => (
            <button
              key={f.id}
              className={`tv-btn pill-btn ${filter === f.id ? 'active' : ''} ${
                zone === 'sidebar' && sideIdx === idx ? 'tv-focused' : ''
              }`}
              style={{ alignItems: 'flex-start', padding: '14px 18px' }}
              onClick={() => {
                setZone('sidebar');
                setSideIdx(idx);
                setFilter(f.id);
                setListIdx(0);
              }}
            >
              {f.label}
            </button>
          ))}

          <button
            className={`tv-btn action-primary ${
              zone === 'sidebar' && sideIdx === 4 ? 'tv-focused' : ''
            }`}
            style={{ fontSize: 22, marginTop: 10, opacity: records.length > 0 ? 1 : 0.45 }}
            onClick={() => records.length > 0 && onStartWrongTraining(filter)}
          >
            ⚔️ 错题特训出战 ({records.length})
          </button>

          <button
            className={`tv-btn action-secondary ${
              zone === 'sidebar' && sideIdx === 5 ? 'tv-focused' : ''
            }`}
            onClick={onBackHome}
          >
            🏠 返回选关大厅
          </button>

          <div className="summary-card" style={{ marginTop: 'auto' }}>
            <div style={{ fontSize: 19, fontWeight: 800, color: '#ffe047', marginBottom: 8 }}>
              各科累计答对 / 总题数
            </div>
            <div className="summary-line" style={{ fontSize: 17 }}>
              • 英语：{save.stats.english.correct} / {save.stats.english.answered} 题
            </div>
            <div className="summary-line" style={{ fontSize: 17 }}>
              • 数学：{save.stats.math.correct} / {save.stats.math.answered} 题
            </div>
            <div className="summary-line" style={{ fontSize: 17 }}>
              • 语文：{save.stats.chinese.correct} / {save.stats.chinese.answered} 题
            </div>
          </div>
        </aside>

        <section className="wrong-list-panel">
          {records.length === 0 ? (
            <div
              style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 14,
                color: '#475569',
              }}
            >
              <div style={{ fontSize: 72 }}>🌟</div>
              <div style={{ fontSize: 32, fontWeight: 900 }}>太棒了！当前筛选下没有错题</div>
              <div style={{ fontSize: 22 }}>去草坪闯关挑战更多同步练习题吧！</div>
            </div>
          ) : (
            records.map((rec, idx) => {
              const q = rec.question;
              const isFocused = zone === 'list' && listIdx === idx;
              return (
                <div
                  key={q.id}
                  ref={(el) => {
                    itemRefs.current[idx] = el;
                  }}
                  className={`wrong-item ${isFocused ? 'tv-focused' : ''}`}
                  onClick={() => {
                    setZone('list');
                    setListIdx(idx);
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="unit-pill">
                      {q.textbook} · {q.unit}
                    </span>
                    <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                      <span style={{ fontSize: 18, fontWeight: 800, color: '#0369a1' }}>
                        巩固进度：{rec.masteredCount}/2
                      </span>
                      <button
                        className="tv-btn"
                        style={{
                          padding: '6px 14px',
                          background: '#16a34a',
                          color: '#fff',
                          fontSize: 18,
                          fontWeight: 800,
                        }}
                        onClick={(e) => {
                          e.stopPropagation();
                          onRemoveRecord(q.id);
                        }}
                      >
                        ✅ 已掌握(移除)
                      </button>
                    </div>
                  </div>
                  <div style={{ fontSize: 24, fontWeight: 900, color: '#0f172a' }}>{q.prompt}</div>
                  <div style={{ display: 'flex', gap: 24, fontSize: 20, fontWeight: 700, flexWrap: 'wrap' }}>
                    <span style={{ color: '#dc2626' }}>
                      曾误选：{LETTERS[rec.lastWrongIndex]}. {q.options[rec.lastWrongIndex] ?? '—'}
                    </span>
                    <span style={{ color: '#15803d' }}>
                      正确答案：{LETTERS[q.answerIndex]}. {q.options[q.answerIndex]}
                    </span>
                  </div>
                  <div style={{ fontSize: 19, color: '#475569' }}>💡 解析：{q.explanation}</div>
                </div>
              );
            })
          )}
        </section>
      </div>
    </div>
  );
};

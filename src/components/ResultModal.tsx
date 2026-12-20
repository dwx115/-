import React, { useEffect, useState } from 'react';
import { MONSTER_THEMES } from '../data/monsterThemes';
import { registerTvKeyHandler } from '../engine/tvInput';
import { sound } from '../game/sound';
import type { GameOverSummary, MonsterTheme } from '../types';

interface ResultModalProps {
  summary: GameOverSummary;
  levelId: number;
  monsterTheme: MonsterTheme;
  onNextLevel: () => void;
  onReplay: () => void;
  onOpenWrongBook: () => void;
  onExitHome: () => void;
}

export const ResultModal: React.FC<ResultModalProps> = ({
  summary,
  levelId,
  monsterTheme,
  onNextLevel,
  onReplay,
  onOpenWrongBook,
  onExitHome,
}) => {
  const canNext = summary.victory && levelId < 5;
  const actions: Array<{ label: string; style: string; run: () => void }> = [];

  if (canNext) {
    actions.push({ label: '🚀 挑战下一关', style: 'gold', run: onNextLevel });
  }
  actions.push({ label: '🔄 再战一局', style: canNext ? '' : 'gold', run: onReplay });
  actions.push({ label: '📓 查看错题本', style: '', run: onOpenWrongBook });
  actions.push({ label: '🏠 返回选关大厅', style: '', run: onExitHome });

  const [focusIdx, setFocusIdx] = useState(0);

  useEffect(() => {
    return registerTvKeyHandler((action) => {
      if (action === 'up' || action === 'left') {
        setFocusIdx((i) => (i + actions.length - 1) % actions.length);
        sound.playFocus();
        return true;
      }
      if (action === 'down' || action === 'right') {
        setFocusIdx((i) => (i + 1) % actions.length);
        sound.playFocus();
        return true;
      }
      if (action === 'ok') {
        sound.playConfirm();
        actions[focusIdx].run();
        return true;
      }
      if (action === 'back') {
        sound.playConfirm();
        onExitHome();
        return true;
      }
      return true;
    });
  }, [focusIdx, actions.length]);

  const acc =
    summary.answeredCount > 0
      ? Math.round((summary.correctCount / summary.answeredCount) * 100)
      : 0;

  return (
    <div className="modal-overlay">
      <div className="dialog-card wide">
        <div style={{ fontSize: 64 }}>
          {summary.victory ? '🏆' : MONSTER_THEMES[monsterTheme].icon}
        </div>
        <div className="dialog-title">
          {summary.victory ? '守卫成功！草坪安全啦！' : MONSTER_THEMES[monsterTheme].defeatMessage}
        </div>

        {summary.victory && (
          <div style={{ fontSize: 52, color: '#facc15', letterSpacing: 10 }}>
            {'★'.repeat(summary.stars)}
            {'☆'.repeat(3 - summary.stars)}
          </div>
        )}

        <div className="stats-mini-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)', gap: 14 }}>
          <div className="stats-mini-box" style={{ padding: 16 }}>
            <div className="stats-mini-label">本局答题</div>
            <div className="stats-mini-val">{summary.answeredCount} 题</div>
          </div>
          <div className="stats-mini-box" style={{ padding: 16 }}>
            <div className="stats-mini-label">答题正确率</div>
            <div className="stats-mini-val">{acc}%</div>
          </div>
          <div className="stats-mini-box" style={{ padding: 16 }}>
            <div className="stats-mini-label">最高连击</div>
            <div className="stats-mini-val">{summary.bestStreak}</div>
          </div>
          <div className="stats-mini-box" style={{ padding: 16 }}>
            <div className="stats-mini-label">本局错题</div>
            <div className="stats-mini-val">{summary.sessionWrongIds.length} 题</div>
          </div>
        </div>

        <div className="dialog-list" style={{ marginTop: 8 }}>
          {actions.map((act, idx) => (
            <button
              key={act.label}
              className={`tv-btn dialog-btn ${act.style} ${focusIdx === idx ? 'tv-focused' : ''}`}
              onClick={act.run}
            >
              {act.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

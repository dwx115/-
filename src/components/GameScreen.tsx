import React, { useEffect, useRef, useState } from 'react';
import { PLANT_CATALOG, PLANT_ORDER } from '../data/levels';
import { getMonsterName } from '../data/monsterThemes';
import { getGradeLabel, getSubjectLabel, pickQuestion } from '../engine/questionEngine';
import { registerTvKeyHandler } from '../engine/tvInput';
import { CANVAS_H, CANVAS_W, PvzGameEngine } from '../game/engine';
import { renderPvzCanvas } from '../game/renderer';
import { sound } from '../game/sound';
import type { GameOverSummary, HudSnapshot, Question, QuizRequest, SaveData, UserSettings } from '../types';
import { PlantIcon } from './PlantIcon';
import { QuizModal } from './QuizModal';
import { ResultModal } from './ResultModal';

interface GameScreenProps {
  save: SaveData;
  wrongOnlyMode: boolean;
  onRecordQuizResult: (question: Question, selectedIndex: number, isCorrect: boolean, streak: number) => void;
  onRecordVictory: (stars: number) => void;
  onUpdateSettings: (settings: UserSettings) => void;
  onNextLevel: () => void;
  onReplay: () => void;
  onOpenWrongBook: () => void;
  onExitHome: () => void;
}

interface ActiveQuizState {
  request: QuizRequest;
  question: Question;
  fromWrongBook: boolean;
}

export const GameScreen: React.FC<GameScreenProps> = ({
  save,
  wrongOnlyMode,
  onRecordQuizResult,
  onRecordVictory,
  onUpdateSettings,
  onNextLevel,
  onReplay,
  onOpenWrongBook,
  onExitHome,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<PvzGameEngine | null>(null);
  const recentIdsRef = useRef<string[]>([]);
  const mixedTurnRef = useRef<number>(0);

  // Keep latest save ref for quiz generator without restarting engine
  const saveRef = useRef(save);
  saveRef.current = save;

  const [hud, setHud] = useState<HudSnapshot | null>(null);
  const [activeQuiz, setActiveQuiz] = useState<ActiveQuizState | null>(null);
  const [gameOver, setGameOver] = useState<GameOverSummary | null>(null);
  const [pauseFocusIdx, setPauseFocusIdx] = useState<number>(0);

  useEffect(() => {
    sound.unlock();
    if (saveRef.current.settings.bgmEnabled) {
      sound.startBgm();
    }

    const engine = new PvzGameEngine(
      saveRef.current.levelId,
      saveRef.current.mode,
      saveRef.current.monsterTheme,
      {
      onHudSync: (snapshot) => {
        setHud(snapshot);
      },
      onRequestQuiz: (req) => {
        try {
          const cur = saveRef.current;
          const picked = pickQuestion({
            grade: cur.grade,
            subject: cur.subject,
            semester: cur.semester,
            recentIds: recentIdsRef.current,
            wrongBook: cur.wrongBook,
            wrongOnlyMode,
            mixedTurnIndex: mixedTurnRef.current++,
          });
          recentIdsRef.current = [...recentIdsRef.current.slice(-29), picked.question.id];
          engine.setQuizState(true, false);
          setActiveQuiz({
            request: req,
            question: picked.question,
            fromWrongBook: picked.fromWrongBook,
          });
        } catch {
          engine.setQuizState(false, false);
        }
      },
      onGameOver: (summary) => {
        if (summary.victory) {
          onRecordVictory(summary.stars);
        }
        setGameOver(summary);
      },
    });

    engineRef.current = engine;
    engine.start();

    let renderRaf = 0;
    const renderLoop = () => {
      renderRaf = window.requestAnimationFrame(renderLoop);
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          try {
            renderPvzCanvas(ctx, engine);
          } catch {
            // Keep render loop alive if any single draw call fails on legacy TV WebViews
          }
        }
      }
    };
    renderRaf = window.requestAnimationFrame(renderLoop);

    return () => {
      window.cancelAnimationFrame(renderRaf);
      engine.destroy();
      engineRef.current = null;
      sound.stopBgm();
    };
  }, [save.levelId, save.mode, save.monsterTheme, wrongOnlyMode]);

  useEffect(() => {
    if (save.settings.bgmEnabled) {
      sound.startBgm();
    } else {
      sound.stopBgm();
    }
  }, [save.settings.bgmEnabled]);

  useEffect(() => {
    return registerTvKeyHandler((action) => {
      sound.unlock();
      const engine = engineRef.current;
      if (!engine) return false;

      if (activeQuiz || gameOver) {
        return false;
      }

      if (engine.paused) {
        if (action === 'back' || action === 'menu') {
          engine.setPaused(false);
          sound.playConfirm();
          return true;
        }
        if (action === 'up') {
          setPauseFocusIdx((i) => (i + 3) % 4);
          sound.playFocus();
          return true;
        }
        if (action === 'down') {
          setPauseFocusIdx((i) => (i + 1) % 4);
          sound.playFocus();
          return true;
        }
        if (action === 'ok') {
          sound.playConfirm();
          if (pauseFocusIdx === 0) {
            engine.setPaused(false);
          } else if (pauseFocusIdx === 1) {
            onUpdateSettings({
              ...save.settings,
              sfxEnabled: !save.settings.sfxEnabled,
              bgmEnabled: !save.settings.bgmEnabled,
            });
          } else if (pauseFocusIdx === 2) {
            onReplay();
          } else {
            onExitHome();
          }
          return true;
        }
        return true;
      }

      return engine.handleTvAction(action);
    });
  }, [activeQuiz, gameOver, pauseFocusIdx, save.settings, onUpdateSettings, onReplay, onExitHome]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const engine = engineRef.current;
    const canvas = canvasRef.current;
    if (!engine || !canvas) return;
    sound.unlock();
    const rect = canvas.getBoundingClientRect();
    const cx = ((e.clientX - rect.left) / rect.width) * CANVAS_W;
    const cy = ((e.clientY - rect.top) / rect.height) * CANVAS_H;
    engine.handleCanvasClick(cx, cy);
  };

  const handleQuizComplete = (selectedIndex: number, isCorrect: boolean) => {
    const engine = engineRef.current;
    if (!engine || !activeQuiz) return;

    const nextStreak = isCorrect ? engine.streak + 1 : 0;
    onRecordQuizResult(activeQuiz.question, selectedIndex, isCorrect, nextStreak);
    engine.setQuizState(false, false);
    engine.applyQuizOutcome({
      questionId: activeQuiz.question.id,
      isCorrect,
      rewardSun: activeQuiz.request.rewardSun,
      pendingPlant: activeQuiz.request.pendingPlant,
    });
    setActiveQuiz(null);
  };

  const currentPlantName = hud ? PLANT_CATALOG[hud.selectedPlant].name : '豌豆射手';

  const bottomHint = !hud
    ? ''
    : hud.focusZone === 'hud'
    ? '🎮 遥控器：◀▶ 切换顶部植物卡/功能键  |  ▼ 回到草坪  |  确认键 (OK) 选定  |  返回 暂停'
    : hud.shovelMode
    ? '🔨 铲子模式：方向键移到要铲除的植物上  |  确认键 (OK) 铲除  |  返回 取消铲子'
    : `🎮 遥控器：方向键移动草坪  |  确认键 (OK) 种植【${currentPlantName}】 |  ▲ 顶栏选卡/答题/放大招  |  返回 暂停`;

  return (
    <div className="game-wrapper">
      <canvas
        ref={canvasRef}
        className="game-canvas"
        width={CANVAS_W}
        height={CANVAS_H}
        onClick={handleCanvasClick}
      />

      {/* Top HUD */}
      {hud && (
        <>
          <div className="game-hud-top">
            <div className="hud-resources">
              <div className="res-badge">
                <span>☀️ 阳光</span>
                <span style={{ color: '#ffe047' }}>{hud.sun}</span>
              </div>
              <div className="res-sub-row">
                <div className="res-chip" style={{ color: '#7beeff' }}>
                  ⚡ {hud.plantFood}/3
                </div>
                <div className="res-chip" style={{ color: '#ffad5c' }}>
                  🔥 {hud.streak}
                </div>
              </div>
            </div>

            <div className="seed-tray">
              {PLANT_ORDER.map((type, idx) => {
                const item = PLANT_CATALOG[type];
                const cd = hud.cooldowns[type] ?? 0;
                const cdRatio = item.cooldown > 0 ? Math.min(1, cd / item.cooldown) : 0;
                const isSelected = !hud.shovelMode && hud.selectedPlant === type;
                const isFocused = hud.focusZone === 'hud' && hud.hudFocusIndex === idx;
                const affordable = hud.sun >= item.cost;

                return (
                  <button
                    type="button"
                    key={type}
                    className={`tv-btn seed-card ${isSelected ? 'selected' : ''} ${
                      !affordable ? 'unaffordable' : ''
                    } ${isFocused ? 'tv-focused' : ''}`}
                    onFocus={() => engineRef.current?.focusHudIndex(idx)}
                    onClick={(e) => {
                      e.currentTarget.blur();
                      sound.unlock();
                      engineRef.current?.selectPlantByType(type);
                    }}
                  >
                    <PlantIcon type={type} size={56} />
                    <div className="seed-name">{item.name}</div>
                    <div className="seed-cost">{item.cost}</div>
                    {cdRatio > 0 && (
                      <div
                        className="seed-cooldown-overlay"
                        style={{ height: `${Math.round(cdRatio * 100)}%` }}
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="hud-actions">
              <button
                type="button"
                className={`tv-btn hud-act-btn hud-quiz-btn ${
                  hud.focusZone === 'hud' && hud.hudFocusIndex === 7 ? 'tv-focused' : ''
                }`}
                onFocus={() => engineRef.current?.focusHudIndex(7)}
                onClick={(e) => {
                  e.stopPropagation();
                  e.currentTarget.blur();
                  sound.unlock();
                  engineRef.current?.requestManualQuiz();
                }}
              >
                <span style={{ fontSize: 32 }}>🧠</span>
                <span>答题(+阳光)</span>
              </button>

              <button
                type="button"
                className={`tv-btn hud-act-btn hud-ult-btn ${hud.plantFood > 0 ? 'pulse' : ''} ${
                  hud.focusZone === 'hud' && hud.hudFocusIndex === 8 ? 'tv-focused' : ''
                }`}
                style={{ opacity: hud.plantFood > 0 ? 1 : 0.6 }}
                onFocus={() => engineRef.current?.focusHudIndex(8)}
                onClick={(e) => {
                  e.stopPropagation();
                  e.currentTarget.blur();
                  sound.unlock();
                  engineRef.current?.triggerUltimate();
                }}
              >
                <span style={{ fontSize: 30 }}>⚡</span>
                <span>放大招 ({hud.plantFood})</span>
              </button>

              <button
                type="button"
                className={`tv-btn hud-act-btn hud-shovel-btn ${hud.shovelMode ? 'active' : ''} ${
                  hud.focusZone === 'hud' && hud.hudFocusIndex === 9 ? 'tv-focused' : ''
                }`}
                onFocus={() => engineRef.current?.focusHudIndex(9)}
                onClick={(e) => {
                  e.stopPropagation();
                  e.currentTarget.blur();
                  sound.unlock();
                  engineRef.current?.toggleShovel();
                }}
              >
                <span style={{ fontSize: 28 }}>🔨</span>
                <span>铲子</span>
              </button>

              <button
                type="button"
                className={`tv-btn hud-act-btn hud-pause-btn ${
                  hud.focusZone === 'hud' && hud.hudFocusIndex === 10 ? 'tv-focused' : ''
                }`}
                onFocus={() => engineRef.current?.focusHudIndex(10)}
                onClick={(e) => {
                  e.stopPropagation();
                  e.currentTarget.blur();
                  sound.unlock();
                  engineRef.current?.setPaused(true);
                }}
              >
                <span style={{ fontSize: 28 }}>⏸</span>
                <span>暂停</span>
              </button>
            </div>
          </div>

          <div className="hud-wave-strip">
            <span>
              {getGradeLabel(save.grade)} · {getSubjectLabel(save.subject)}
              {wrongOnlyMode ? ' (错题特训)' : ''}
            </span>
            <span>
              波次 {hud.waveIndex}/{hud.totalWaves}
            </span>
            <div className="wave-bar-track">
              <div className="wave-bar-fill" style={{ width: `${Math.round(hud.progress * 100)}%` }} />
            </div>
          </div>

          {hud.bossMaxHp > 0 && (
            <div className="boss-hp-banner">
              <span>👑 {getMonsterName(save.monsterTheme, 'boss')}</span>
              <div className="boss-hp-track">
                <div
                  className="boss-hp-fill"
                  style={{ width: `${Math.round((hud.bossHp / hud.bossMaxHp) * 100)}%` }}
                />
              </div>
              <span>
                {hud.bossHp} / {hud.bossMaxHp}
              </span>
              {hud.bossWeaknessTimer > 0 && (
                <span
                  style={{
                    background: '#facc15',
                    color: '#451a03',
                    padding: '2px 10px',
                    borderRadius: 999,
                    fontSize: 16,
                    fontWeight: 900,
                  }}
                >
                  🎯 弱点破防 ({hud.bossWeaknessTimer.toFixed(1)}s)
                </span>
              )}
            </div>
          )}

          <div className="game-bottom-bar">
            <span>{bottomHint}</span>
            <span style={{ color: '#ffe047' }}>
              已答 {hud.correctCount}/{hud.answeredCount} 题 · 得分 {hud.score}
            </span>
          </div>
        </>
      )}

      {/* Pause Overlay */}
      {hud?.paused && !activeQuiz && !gameOver && (
        <div className="modal-overlay">
          <div className="dialog-card">
            <div className="dialog-title">⏸ 游戏已暂停</div>
            <div className="dialog-list">
              <button
                className={`tv-btn dialog-btn gold ${pauseFocusIdx === 0 ? 'tv-focused' : ''}`}
                onClick={() => engineRef.current?.setPaused(false)}
              >
                ▶️ 继续游戏
              </button>
              <button
                className={`tv-btn dialog-btn ${pauseFocusIdx === 1 ? 'tv-focused' : ''}`}
                onClick={() =>
                  onUpdateSettings({
                    ...save.settings,
                    sfxEnabled: !save.settings.sfxEnabled,
                    bgmEnabled: !save.settings.bgmEnabled,
                  })
                }
              >
                🔊 声音与音乐：{save.settings.sfxEnabled ? '✅ 开启' : '❌ 关闭'}
              </button>
              <button
                className={`tv-btn dialog-btn ${pauseFocusIdx === 2 ? 'tv-focused' : ''}`}
                onClick={onReplay}
              >
                🔄 重新开始本关
              </button>
              <button
                className={`tv-btn dialog-btn danger ${pauseFocusIdx === 3 ? 'tv-focused' : ''}`}
                onClick={onExitHome}
              >
                🏠 返回选关大厅
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Quiz Modal */}
      {activeQuiz && (
        <QuizModal
          question={activeQuiz.question}
          rewardSun={activeQuiz.request.rewardSun}
          streak={hud?.streak ?? 0}
          fromWrongBook={activeQuiz.fromWrongBook}
          ttsEnabled={save.settings.ttsEnabled}
          onPauseWorld={(freeze) => engineRef.current?.setQuizState(true, freeze)}
          onComplete={handleQuizComplete}
        />
      )}

      {/* Victory / Defeat Modal */}
      {gameOver && (
        <ResultModal
          summary={gameOver}
          levelId={save.levelId}
          monsterTheme={save.monsterTheme}
          onNextLevel={onNextLevel}
          onReplay={onReplay}
          onOpenWrongBook={onOpenWrongBook}
          onExitHome={onExitHome}
        />
      )}
    </div>
  );
};

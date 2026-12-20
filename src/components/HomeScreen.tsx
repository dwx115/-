import React, { useEffect, useRef, useState } from 'react';
import { LEVELS } from '../data/levels';
import { MONSTER_THEMES, MONSTER_THEME_ORDER } from '../data/monsterThemes';
import { getGradeLabel, getSubjectLabel, getTextbookSummary } from '../engine/questionEngine';
import { getLevelStarsKey } from '../engine/storage';
import { registerTvKeyHandler } from '../engine/tvInput';
import { drawThemePreview } from '../game/monsterRenderer';
import { sound } from '../game/sound';
import type { GameMode, Grade, SaveData, Semester, Subject, UserSettings } from '../types';

interface HomeScreenProps {
  save: SaveData;
  onUpdateSelection: (
    patch: Partial<Pick<SaveData, 'grade' | 'subject' | 'semester' | 'mode' | 'monsterTheme' | 'levelId'>>
  ) => void;
  onUpdateSettings: (settings: UserSettings) => void;
  onStartGame: (wrongOnlyMode?: boolean) => void;
  onOpenWrongBook: () => void;
}

const GRADES: Grade[] = [1, 2, 3, 4, 5, 6];
const SUBJECTS: Array<{ id: Subject; label: string; sub: string }> = [
  { id: 'english', label: '英语', sub: '外研2026新版' },
  { id: 'math', label: '数学', sub: '北师大2026新版' },
  { id: 'chinese', label: '语文', sub: '人教2026新修订' },
  { id: 'mixed', label: '全科综合', sub: '2026语数英混练' },
];
const SEMESTERS_AND_MODES: Array<
  | { kind: 'semester'; val: Semester; label: string; sub: string }
  | { kind: 'mode'; val: GameMode; label: string; sub: string }
> = [
  { kind: 'semester', val: 'all', label: '全学年', sub: '上下册' },
  { kind: 'semester', val: 1, label: '上册', sub: '第一学期' },
  { kind: 'semester', val: 2, label: '下册', sub: '第二学期' },
  { kind: 'mode', val: 'relaxed', label: '轻松模式', sub: '答题时暂停僵尸' },
  { kind: 'mode', val: 'classic', label: '经典塔防', sub: '实时攻防更刺激' },
];

const THEME_ICONS: Record<string, string> = {
  day: '☀️',
  afternoon: '🌤️',
  sunset: '🌇',
  night: '🌙',
  boss: '👑',
};

export const HomeScreen: React.FC<HomeScreenProps> = ({
  save,
  onUpdateSelection,
  onUpdateSettings,
  onStartGame,
  onOpenWrongBook,
}) => {
  // 2D focus coordinates: row 0..5
  const [focusRow, setFocusRow] = useState<number>(5);
  const [focusCol, setFocusCol] = useState<number>(0);
  const [modal, setModal] = useState<'none' | 'settings' | 'guide'>('none');
  const [modalIdx, setModalIdx] = useState<number>(0);
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const wrongCount = Object.keys(save.wrongBook).length;

  const rowLengths = [6, 4, 5, 3, 5, 4];

  useEffect(() => {
    let raf = 0;
    let lastDraw = 0;
    const animatePreview = (now: number) => {
      raf = window.requestAnimationFrame(animatePreview);
      if (now - lastDraw >= 33) {
        lastDraw = now;
        const canvas = previewCanvasRef.current;
        if (canvas) {
          const ctx = canvas.getContext('2d');
          if (ctx) {
            try {
              drawThemePreview(ctx, save.monsterTheme, canvas.width, canvas.height, now / 1000);
            } catch {
              // Keep preview loop alive on legacy TV WebViews
            }
          }
        }
      }
    };
    raf = window.requestAnimationFrame(animatePreview);
    return () => window.cancelAnimationFrame(raf);
  }, [save.monsterTheme]);

  const activateFocusedItem = (r: number, c: number) => {
    sound.unlock();
    sound.playConfirm();
    if (r === 0) {
      onUpdateSelection({ grade: GRADES[c] });
    } else if (r === 1) {
      onUpdateSelection({ subject: SUBJECTS[c].id });
    } else if (r === 2) {
      const item = SEMESTERS_AND_MODES[c];
      if (item.kind === 'semester') {
        onUpdateSelection({ semester: item.val });
      } else {
        onUpdateSelection({ mode: item.val });
      }
    } else if (r === 3) {
      onUpdateSelection({ monsterTheme: MONSTER_THEME_ORDER[c] });
    } else if (r === 4) {
      const targetLevel = LEVELS[c].id;
      if (save.levelId === targetLevel) {
        onStartGame(false);
      } else {
        onUpdateSelection({ levelId: targetLevel });
        setFocusRow(5);
        setFocusCol(0);
      }
    } else if (r === 5) {
      if (c === 0) onStartGame(false);
      else if (c === 1) onOpenWrongBook();
      else if (c === 2) {
        setModal('settings');
        setModalIdx(0);
      } else if (c === 3) {
        setModal('guide');
        setModalIdx(0);
      }
    }
  };

  useEffect(() => {
    return registerTvKeyHandler((action) => {
      sound.unlock();

      if (modal === 'settings') {
        if (action === 'back' || action === 'menu') {
          setModal('none');
          sound.playFocus();
          return true;
        }
        if (action === 'up') {
          setModalIdx((i) => (i + 3) % 4);
          sound.playFocus();
          return true;
        }
        if (action === 'down') {
          setModalIdx((i) => (i + 1) % 4);
          sound.playFocus();
          return true;
        }
        if (action === 'ok') {
          sound.playConfirm();
          if (modalIdx === 0) {
            onUpdateSettings({ ...save.settings, sfxEnabled: !save.settings.sfxEnabled });
          } else if (modalIdx === 1) {
            onUpdateSettings({ ...save.settings, bgmEnabled: !save.settings.bgmEnabled });
          } else if (modalIdx === 2) {
            onUpdateSettings({ ...save.settings, ttsEnabled: !save.settings.ttsEnabled });
          } else {
            setModal('none');
          }
          return true;
        }
        return true;
      }

      if (modal === 'guide') {
        if (action === 'back' || action === 'ok' || action === 'menu') {
          setModal('none');
          sound.playConfirm();
          return true;
        }
        return true;
      }

      if (action === 'back') {
        // Return false on root HomeScreen so Android TV shows double-back-to-exit toast
        return false;
      }

      if (action === 'up') {
        const nextRow = (focusRow + rowLengths.length - 1) % rowLengths.length;
        setFocusRow(nextRow);
        setFocusCol((c) => Math.min(c, rowLengths[nextRow] - 1));
        sound.playFocus();
        return true;
      }
      if (action === 'down') {
        const nextRow = (focusRow + 1) % rowLengths.length;
        setFocusRow(nextRow);
        setFocusCol((c) => Math.min(c, rowLengths[nextRow] - 1));
        sound.playFocus();
        return true;
      }
      if (action === 'left') {
        const len = rowLengths[focusRow];
        setFocusCol((c) => (c + len - 1) % len);
        sound.playFocus();
        return true;
      }
      if (action === 'right') {
        const len = rowLengths[focusRow];
        setFocusCol((c) => (c + 1) % len);
        sound.playFocus();
        return true;
      }
      if (action === 'ok') {
        activateFocusedItem(focusRow, focusCol);
        return true;
      }
      if (action === 'quiz') {
        onStartGame(false);
        return true;
      }
      return false;
    });
  }, [focusRow, focusCol, modal, modalIdx, save]);

  const totalAnswered =
    save.stats.english.answered + save.stats.math.answered + save.stats.chinese.answered;
  const totalCorrect =
    save.stats.english.correct + save.stats.math.correct + save.stats.chinese.correct;
  const accuracy = totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0;

  return (
    <div className="tv-safe-frame home-bg">
      <header className="home-header">
        <div className="home-title-wrap">
          <div className="home-logo-badge">🌻</div>
          <div>
            <div className="home-title">植物大战僵尸 · 学科大作战</div>
            <div className="home-subtitle">小米电视遥控器专属版 · 2026新版小学语数英全同步</div>
          </div>
        </div>
        <div className="home-edition-pill">{getTextbookSummary(save.grade)}</div>
      </header>

      <div className="home-body">
        <div className="home-controls-col">
          {/* Row 0: Grade */}
          <div className="control-group">
            <div className="group-label">
              <span>1. 选择年级（小学全学段同步）</span>
              <span>当前：{getGradeLabel(save.grade)}</span>
            </div>
            <div className="group-row cols-6">
              {GRADES.map((g, idx) => (
                <button
                  key={g}
                  className={`tv-btn pill-btn ${save.grade === g ? 'active' : ''} ${
                    focusRow === 0 && focusCol === idx ? 'tv-focused' : ''
                  }`}
                  onClick={() => {
                    setFocusRow(0);
                    setFocusCol(idx);
                    onUpdateSelection({ grade: g });
                    sound.playConfirm();
                  }}
                >
                  <span>{getGradeLabel(g)}</span>
                  <span className="pill-sub">{g <= 2 ? '启蒙/一起' : '三起同步'}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Row 1: Subject */}
          <div className="control-group">
            <div className="group-label">
              <span>2. 选择学科教材版本</span>
              <span>当前：{getSubjectLabel(save.subject)}</span>
            </div>
            <div className="group-row cols-4">
              {SUBJECTS.map((sub, idx) => (
                <button
                  key={sub.id}
                  className={`tv-btn pill-btn ${save.subject === sub.id ? 'active' : ''} ${
                    focusRow === 1 && focusCol === idx ? 'tv-focused' : ''
                  }`}
                  onClick={() => {
                    setFocusRow(1);
                    setFocusCol(idx);
                    onUpdateSelection({ subject: sub.id });
                    sound.playConfirm();
                  }}
                >
                  <span>{sub.label}</span>
                  <span className="pill-sub">{sub.sub}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Row 2: Semester & Mode */}
          <div className="control-group">
            <div className="group-label">
              <span>3. 学期范围 与 游戏节奏模式</span>
              <span>
                {save.semester === 'all' ? '上下册全练' : save.semester === 1 ? '上册专项' : '下册专项'} ·{' '}
                {save.mode === 'relaxed' ? '轻松模式（答题暂停僵尸）' : '经典塔防（实时攻防）'}
              </span>
            </div>
            <div className="group-row cols-5">
              {SEMESTERS_AND_MODES.map((item, idx) => {
                const isActive =
                  item.kind === 'semester' ? save.semester === item.val : save.mode === item.val;
                return (
                  <button
                    key={`${item.kind}_${item.val}`}
                    className={`tv-btn pill-btn ${isActive ? 'active' : ''} ${
                      focusRow === 2 && focusCol === idx ? 'tv-focused' : ''
                    }`}
                    onClick={() => {
                      setFocusRow(2);
                      setFocusCol(idx);
                      if (item.kind === 'semester') onUpdateSelection({ semester: item.val });
                      else onUpdateSelection({ mode: item.val });
                      sound.playConfirm();
                    }}
                  >
                    <span>{item.label}</span>
                    <span className="pill-sub">{item.sub}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Row 3: Monster Theme */}
          <div className="control-group">
            <div className="group-label">
              <span>4. 怪物模板主题（含跃迁/护盾/暴走新机制）</span>
              <span>当前：{MONSTER_THEMES[save.monsterTheme].icon} {MONSTER_THEMES[save.monsterTheme].label}</span>
            </div>
            <div className="group-row cols-3">
              {MONSTER_THEME_ORDER.map((themeId, idx) => {
                const meta = MONSTER_THEMES[themeId];
                return (
                  <button
                    key={themeId}
                    className={`tv-btn pill-btn ${save.monsterTheme === themeId ? 'active' : ''} ${
                      focusRow === 3 && focusCol === idx ? 'tv-focused' : ''
                    }`}
                    onClick={() => {
                      setFocusRow(3);
                      setFocusCol(idx);
                      onUpdateSelection({ monsterTheme: themeId });
                      sound.playConfirm();
                    }}
                  >
                    <span>{meta.icon} {meta.label}</span>
                    <span className="pill-sub">{meta.subtitle}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Row 4: Levels */}
          <div className="control-group">
            <div className="group-label">
              <span>5. 选择守卫关卡（已通关 {save.stats.totalWins} 次）</span>
              <span>选定关卡按确认开始</span>
            </div>
            <div className="group-row cols-5">
              {LEVELS.map((lvl, idx) => {
                const starsKey = getLevelStarsKey(save.grade, save.subject, lvl.id);
                const stars = save.levelStars[starsKey] ?? 0;
                return (
                  <button
                    key={lvl.id}
                    className={`tv-btn level-card ${save.levelId === lvl.id ? 'active' : ''} ${
                      focusRow === 4 && focusCol === idx ? 'tv-focused' : ''
                    }`}
                    onClick={() => {
                      setFocusRow(4);
                      setFocusCol(idx);
                      if (save.levelId === lvl.id) onStartGame(false);
                      else onUpdateSelection({ levelId: lvl.id });
                      sound.playConfirm();
                    }}
                  >
                    <span className="level-theme-icon">{THEME_ICONS[lvl.theme]}</span>
                    <span className="level-name">{lvl.name}</span>
                    <span className="level-stars">
                      {'★'.repeat(stars)}
                      {'☆'.repeat(3 - stars)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Row 5: Main Actions */}
          <div className="home-actions-row">
            <button
              className={`tv-btn action-primary ${
                focusRow === 5 && focusCol === 0 ? 'tv-focused' : ''
              }`}
              onClick={() => onStartGame(false)}
            >
              🚀 开始防守出战
            </button>
            <button
              className={`tv-btn action-secondary ${
                focusRow === 5 && focusCol === 1 ? 'tv-focused' : ''
              }`}
              onClick={onOpenWrongBook}
            >
              📓 错题本 ({wrongCount})
            </button>
            <button
              className={`tv-btn action-secondary ${
                focusRow === 5 && focusCol === 2 ? 'tv-focused' : ''
              }`}
              onClick={() => {
                setModal('settings');
                setModalIdx(0);
              }}
            >
              🔊 音效设置
            </button>
            <button
              className={`tv-btn action-secondary ${
                focusRow === 5 && focusCol === 3 ? 'tv-focused' : ''
              }`}
              onClick={() => {
                setModal('guide');
                setModalIdx(0);
              }}
            >
              🎮 遥控器指南
            </button>
          </div>
        </div>

        {/* Right Summary Sidebar */}
        <aside className="home-summary-panel">
          <div className="summary-card">
            <div className="summary-title">📚 当前出战配置</div>
            <div className="summary-line">
              <strong>年级：</strong>
              {getGradeLabel(save.grade)}（{save.semester === 'all' ? '全学年' : save.semester === 1 ? '上册' : '下册'}）
            </div>
            <div className="summary-line">
              <strong>学科：</strong>
              {getSubjectLabel(save.subject)}
            </div>
            <div className="summary-line">
              <strong>模式：</strong>
              {save.mode === 'relaxed'
                ? '轻松模式（缺阳光点空地直接答题种植）'
                : '经典塔防（僵尸实时进攻，节奏紧张）'}
            </div>
            <div className="summary-line">
              <strong>关卡：</strong>
              {LEVELS.find((l) => l.id === save.levelId)?.name}
            </div>
          </div>

          <div className="summary-card">
            <div className="summary-title">
              {MONSTER_THEMES[save.monsterTheme].icon} 怪物实时预览（{MONSTER_THEMES[save.monsterTheme].label}）
            </div>
            <canvas
              ref={previewCanvasRef}
              className="monster-preview-canvas"
              width={480}
              height={152}
            />
            <div className="summary-line" style={{ fontSize: 16, marginTop: 6 }}>
              包含：跃迁跳越、前盾挡冰、暴走加速与 Boss 弱点破防技能！
            </div>
          </div>

          <div className="summary-card">
            <div className="summary-title">🏆 学习战绩统计</div>
            <div className="summary-line">
              累计答题 <strong>{totalAnswered}</strong> 题 · 总正确率 <strong>{accuracy}%</strong>
            </div>
            <div className="stats-mini-grid">
              <div className="stats-mini-box">
                <div className="stats-mini-label">英语最高连击</div>
                <div className="stats-mini-val">{save.stats.english.bestStreak}</div>
              </div>
              <div className="stats-mini-box">
                <div className="stats-mini-label">数学最高连击</div>
                <div className="stats-mini-val">{save.stats.math.bestStreak}</div>
              </div>
              <div className="stats-mini-box">
                <div className="stats-mini-label">语文最高连击</div>
                <div className="stats-mini-val">{save.stats.chinese.bestStreak}</div>
              </div>
            </div>
          </div>

          <div className="summary-card">
            <div className="summary-title">📺 小米遥控器操作</div>
            <div className="remote-mini-tips">
              <div>• <strong>方向键</strong>：移动草坪格子 / 顶部植物卡</div>
              <div>• <strong>确认键 (OK)</strong>：种植植物 / 选卡 / 答题</div>
              <div>• <strong>返回键</strong>：暂停菜单 / 取消铲子</div>
              <div>• <strong>连对3题</strong>：送 1 颗 ⚡ 能量豆放大招！</div>
            </div>
          </div>
        </aside>
      </div>

      {/* Settings Modal */}
      {modal === 'settings' && (
        <div className="modal-overlay">
          <div className="dialog-card">
            <div className="dialog-title">🔊 声音与朗读设置</div>
            <div className="dialog-list">
              <button
                className={`tv-btn dialog-btn ${modalIdx === 0 ? 'tv-focused' : ''}`}
                onClick={() =>
                  onUpdateSettings({ ...save.settings, sfxEnabled: !save.settings.sfxEnabled })
                }
              >
                游戏音效：{save.settings.sfxEnabled ? '✅ 已开启' : '❌ 已关闭'}
              </button>
              <button
                className={`tv-btn dialog-btn ${modalIdx === 1 ? 'tv-focused' : ''}`}
                onClick={() =>
                  onUpdateSettings({ ...save.settings, bgmEnabled: !save.settings.bgmEnabled })
                }
              >
                背景音乐：{save.settings.bgmEnabled ? '✅ 已开启' : '❌ 已关闭'}
              </button>
              <button
                className={`tv-btn dialog-btn ${modalIdx === 2 ? 'tv-focused' : ''}`}
                onClick={() =>
                  onUpdateSettings({ ...save.settings, ttsEnabled: !save.settings.ttsEnabled })
                }
              >
                英语单词朗读 (TTS)：{save.settings.ttsEnabled ? '✅ 已开启' : '❌ 已关闭'}
              </button>
              <button
                className={`tv-btn dialog-btn gold ${modalIdx === 3 ? 'tv-focused' : ''}`}
                onClick={() => setModal('none')}
              >
                返回大厅
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Remote Guide Modal */}
      {modal === 'guide' && (
        <div className="modal-overlay">
          <div className="dialog-card wide">
            <div className="dialog-title">🎮 小米电视遥控器 & 键盘指南</div>
            <div className="summary-card" style={{ textAlign: 'left' }}>
              <div className="remote-mini-tips" style={{ fontSize: 23, gap: 12 }}>
                <div>1. <strong>选植物与种植物</strong>：在草坪按 <strong>上键</strong> 到顶栏选植物卡，按 <strong>确认键</strong> 选中后自动回到草坪，移到空格按 <strong>确认键</strong> 即可种植！</div>
                <div>2. <strong>阳光自动吸取</strong>：天上掉的、向日葵产的阳光会自动飞入阳光罐，也可以移过去立刻收，完全不手忙脚乱。</div>
                <div>3. <strong>答题赚阳光</strong>：按顶部 <strong>🧠 答题(+阳光)</strong> 按钮（或键盘 Q / F1）；轻松模式下阳光不够时，直接对空地按确认键也能立刻答题种植！</div>
                <div>4. <strong>能量豆大招</strong>：开局送 1 颗能量豆，每连对 3 题再送 1 颗！对准已种下的植物按顶部 <strong>⚡ 放大招</strong>（或键盘 E / F2），可释放超级弹幕、全屏冰封或钢铁护甲！</div>
                <div>5. <strong>电脑键盘快捷键</strong>：方向键移动，Enter/Space 确认，Esc 暂停，1~7 选植物，Q 答题，E 放大招，X 铲子。</div>
              </div>
            </div>
            <button className="tv-btn dialog-btn gold tv-focused" onClick={() => setModal('none')}>
              我知道了（按确认键返回）
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

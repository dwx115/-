import React, { useEffect, useRef, useState } from 'react';
import { registerTvKeyHandler, speakEnglish, stopSpeech } from '../engine/tvInput';
import { sound } from '../game/sound';
import type { Question } from '../types';

interface QuizModalProps {
  question: Question;
  rewardSun: number;
  streak: number;
  fromWrongBook: boolean;
  ttsEnabled: boolean;
  onPauseWorld?: (freeze: boolean) => void;
  onComplete: (selectedIndex: number, isCorrect: boolean) => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export const QuizModal: React.FC<QuizModalProps> = ({
  question,
  rewardSun,
  streak,
  fromWrongBook,
  ttsEnabled,
  onPauseWorld,
  onComplete,
}) => {
  const [focusArea, setFocusArea] = useState<'speak' | 'option'>('option');
  const [focusIdx, setFocusIdx] = useState<number>(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const autoCloseTimerRef = useRef<number | null>(null);
  const openedAtRef = useRef<number>(Date.now());

  const hasSpeak = question.subject === 'english' && Boolean(question.speakText);
  const isAnswered = selectedIdx !== null;
  const isCorrect = isAnswered && selectedIdx === question.answerIndex;

  useEffect(() => {
    openedAtRef.current = Date.now();
    const active = document.activeElement as HTMLElement | null;
    if (active && active !== document.body && typeof active.blur === 'function') {
      active.blur();
    }
    if (hasSpeak && ttsEnabled && question.speakText) {
      speakEnglish(question.speakText, true);
    }
    return () => {
      stopSpeech();
      if (autoCloseTimerRef.current !== null) {
        window.clearTimeout(autoCloseTimerRef.current);
      }
    };
  }, [question.id, hasSpeak, ttsEnabled, question.speakText]);

  const submitChoice = (idx: number) => {
    if (selectedIdx !== null) return;
    setSelectedIdx(idx);
    const ok = idx === question.answerIndex;
    if (ok) {
      sound.playCorrect(streak + 1);
      autoCloseTimerRef.current = window.setTimeout(() => {
        onComplete(idx, true);
      }, 1150);
    } else {
      sound.playWrong();
      onPauseWorld?.(true);
    }
  };

  useEffect(() => {
    return registerTvKeyHandler((action) => {
      if (isAnswered) {
        if (action === 'ok' || action === 'back') {
          if (autoCloseTimerRef.current !== null) {
            window.clearTimeout(autoCloseTimerRef.current);
          }
          sound.playConfirm();
          onComplete(selectedIdx!, isCorrect);
          return true;
        }
        return true;
      }

      if (action === 'digit1' || action === 'digit2' || action === 'digit3' || action === 'digit4') {
        const idx = Number(action.replace('digit', '')) - 1;
        setFocusArea('option');
        setFocusIdx(idx);
        submitChoice(idx);
        return true;
      }

      if (action === 'up') {
        if (focusArea === 'option') {
          if (focusIdx >= 2) {
            setFocusIdx(focusIdx - 2);
            sound.playFocus();
          } else if (hasSpeak) {
            setFocusArea('speak');
            sound.playFocus();
          }
        }
        return true;
      }

      if (action === 'down') {
        if (focusArea === 'speak') {
          setFocusArea('option');
          setFocusIdx(0);
          sound.playFocus();
        } else if (focusIdx < 2) {
          setFocusIdx(focusIdx + 2);
          sound.playFocus();
        }
        return true;
      }

      if (action === 'left') {
        if (focusArea === 'option') {
          setFocusIdx((i) => (i % 2 === 1 ? i - 1 : i + 1));
          sound.playFocus();
        }
        return true;
      }

      if (action === 'right') {
        if (focusArea === 'option') {
          setFocusIdx((i) => (i % 2 === 0 ? i + 1 : i - 1));
          sound.playFocus();
        }
        return true;
      }

      if (action === 'ok') {
        if (Date.now() - openedAtRef.current < 240) {
          return true;
        }
        if (focusArea === 'speak' && question.speakText) {
          speakEnglish(question.speakText, true);
        } else {
          submitChoice(focusIdx);
        }
        return true;
      }

      // Prevent back from skipping the question unintentionally while answering
      if (action === 'back') {
        return true;
      }

      return true;
    });
  }, [focusArea, focusIdx, isAnswered, selectedIdx, isCorrect, hasSpeak, question]);

  const subjectClass =
    question.subject === 'english'
      ? 'subject-english'
      : question.subject === 'math'
      ? 'subject-math'
      : 'subject-chinese';

  const subjectName =
    question.subject === 'english' ? '英语' : question.subject === 'math' ? '数学' : '语文';

  return (
    <div
      className="modal-overlay"
      style={{
        position: 'absolute',
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
        width: '100%',
        height: '100%',
        zIndex: 999,
      }}
    >
      <div className="quiz-card">
        <div className="quiz-top-meta">
          <div className="quiz-tags">
            <span className={`subject-pill ${subjectClass}`}>{subjectName}</span>
            <span className="unit-pill">
              {question.textbook} · {question.unit}
            </span>
            {fromWrongBook && (
              <span className="unit-pill" style={{ background: '#fee2e2', color: '#991b1b' }}>
                📓 错题特训
              </span>
            )}
          </div>
          <div className="quiz-tags">
            {streak >= 1 && (
              <span className="reward-pill" style={{ background: '#ffedd5', borderColor: '#f97316' }}>
                🔥 已连对 {streak} 题
              </span>
            )}
            <span className="reward-pill">答对 +{rewardSun} ☀️</span>
          </div>
        </div>

        <div className="quiz-prompt-box">
          <div className={`quiz-prompt-text ${question.prompt.length > 36 ? 'long' : ''}`}>
            {question.prompt}
          </div>
          {hasSpeak && (
            <button
              type="button"
              className={`tv-btn speak-btn ${!isAnswered && focusArea === 'speak' ? 'tv-focused' : ''}`}
              onFocus={() => setFocusArea('speak')}
              onClick={(e) => {
                e.currentTarget.blur();
                if (question.speakText) speakEnglish(question.speakText, true);
              }}
            >
              🔊 朗读
            </button>
          )}
        </div>

        <div className="quiz-options-grid">
          {question.options.map((opt, idx) => {
            const isThisSelected = selectedIdx === idx;
            const isThisRight = idx === question.answerIndex;
            let stateClass = '';
            if (isAnswered) {
              if (isThisRight) stateClass = 'correct';
              else if (isThisSelected) stateClass = 'wrong';
            }

            return (
              <button
                type="button"
                key={idx}
                className={`tv-btn quiz-option-btn ${stateClass} ${
                  !isAnswered && focusArea === 'option' && focusIdx === idx ? 'tv-focused' : ''
                }`}
                onFocus={() => {
                  setFocusArea('option');
                  setFocusIdx(idx);
                }}
                onClick={(e) => {
                  e.currentTarget.blur();
                  if (Date.now() - openedAtRef.current < 150) return;
                  submitChoice(idx);
                }}
              >
                <span className="opt-letter">{OPTION_LETTERS[idx]}</span>
                <span>{opt}</span>
              </button>
            );
          })}
        </div>

        {isAnswered ? (
          <div className={`quiz-feedback-box ${isCorrect ? 'ok' : 'err'}`}>
            <div>
              <div className="feedback-title">
                {isCorrect
                  ? `🎉 太棒了！答对啦（+${rewardSun}☀️）`
                  : `💡 正确答案是 ${OPTION_LETTERS[question.answerIndex]}：${question.options[question.answerIndex]}`}
              </div>
              <div className="feedback-exp">解析：{question.explanation}</div>
            </div>
            <button
              type="button"
              className="tv-btn continue-btn tv-focused"
              onClick={(e) => {
                e.currentTarget.blur();
                if (autoCloseTimerRef.current !== null) {
                  window.clearTimeout(autoCloseTimerRef.current);
                }
                onComplete(selectedIdx!, isCorrect);
              }}
            >
              {isCorrect ? '继续战斗 (OK)' : '记住了，继续 (OK)'}
            </button>
          </div>
        ) : (
          <div style={{ fontSize: 20, color: '#5c4b37', fontWeight: 700, textAlign: 'center' }}>
            遥控器方向键选择答案 · 按确认键 (OK) 提交{hasSpeak ? ' · 按上键可重听英语朗读' : ''}
          </div>
        )}
      </div>
    </div>
  );
};

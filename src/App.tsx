import React, { useCallback, useEffect, useState } from 'react';
import { GameScreen } from './components/GameScreen';
import { HomeScreen } from './components/HomeScreen';
import { WrongBookScreen } from './components/WrongBookScreen';
import {
  loadSaveData,
  persistSaveData,
  recordLevelVictoryInSave,
  recordQuizResultInSave,
} from './engine/storage';
import { installTvInputBridge } from './engine/tvInput';
import { preloadPlantAndMapAssets } from './game/plantAndMapAssets';
import { sound } from './game/sound';
import { preloadZombieSprites } from './game/zombieSprites';
import type { Question, SaveData, Subject, UserSettings } from './types';

type Screen = 'home' | 'game' | 'wrongbook';

export const App: React.FC = () => {
  const [save, setSave] = useState<SaveData>(() => loadSaveData());
  const [screen, setScreen] = useState<Screen>('home');
  const [wrongOnlyMode, setWrongOnlyMode] = useState<boolean>(false);
  const [sessionKey, setSessionKey] = useState<number>(1);
  const [stageScale, setStageScale] = useState<number>(1);

  useEffect(() => {
    preloadZombieSprites();
    preloadPlantAndMapAssets();
    const cleanup = installTvInputBridge();
    return cleanup;
  }, []);

  useEffect(() => {
    sound.setSettings({
      bgmEnabled: save.settings.bgmEnabled,
      sfxEnabled: save.settings.sfxEnabled,
    });
    persistSaveData(save);
  }, [save]);

  useEffect(() => {
    const updateScale = () => {
      const vw = document.documentElement.clientWidth || window.innerWidth;
      const vh = document.documentElement.clientHeight || window.innerHeight;
      const sx = vw / 1920;
      const sy = vh / 1080;
      setStageScale(Math.min(sx, sy));
    };
    updateScale();
    window.addEventListener('resize', updateScale);
    return () => window.removeEventListener('resize', updateScale);
  }, []);

  const handleUpdateSelection = useCallback(
    (
      patch: Partial<
        Pick<SaveData, 'grade' | 'subject' | 'semester' | 'mode' | 'monsterTheme' | 'levelId'>
      >
    ) => {
      setSave((prev) => ({ ...prev, ...patch }));
    },
    []
  );

  const handleUpdateSettings = useCallback((settings: UserSettings) => {
    setSave((prev) => ({ ...prev, settings }));
  }, []);

  const handleStartGame = useCallback((isWrongOnly = false) => {
    setWrongOnlyMode(isWrongOnly);
    setSessionKey((k) => k + 1);
    setScreen('game');
  }, []);

  const handleRecordQuizResult = useCallback(
    (question: Question, selectedIndex: number, isCorrect: boolean, streak: number) => {
      setSave((prev) => recordQuizResultInSave(prev, question, selectedIndex, isCorrect, streak));
    },
    []
  );

  const handleRecordVictory = useCallback((stars: number) => {
    setSave((prev) => recordLevelVictoryInSave(prev, prev.grade, prev.subject, prev.levelId, stars));
  }, []);

  const handleNextLevel = useCallback(() => {
    setSave((prev) => ({
      ...prev,
      levelId: Math.min(5, prev.levelId + 1),
    }));
    setSessionKey((k) => k + 1);
  }, []);

  const handleReplay = useCallback(() => {
    setSessionKey((k) => k + 1);
  }, []);

  const handleRemoveWrongRecord = useCallback((questionId: string) => {
    setSave((prev) => {
      const next = { ...prev.wrongBook };
      delete next[questionId];
      return { ...prev, wrongBook: next };
    });
  }, []);

  const handleStartWrongTraining = useCallback((filterSubject: Subject) => {
    setSave((prev) => ({ ...prev, subject: filterSubject }));
    setWrongOnlyMode(true);
    setSessionKey((k) => k + 1);
    setScreen('game');
  }, []);

  return (
    <div className="tv-viewport">
      <div
        className="tv-stage"
        style={{ transform: `translate(-50%, -50%) scale(${stageScale})` }}
      >
        {screen === 'home' && (
          <HomeScreen
            save={save}
            onUpdateSelection={handleUpdateSelection}
            onUpdateSettings={handleUpdateSettings}
            onStartGame={handleStartGame}
            onOpenWrongBook={() => setScreen('wrongbook')}
          />
        )}

        {screen === 'game' && (
          <GameScreen
            key={sessionKey}
            save={save}
            wrongOnlyMode={wrongOnlyMode}
            onRecordQuizResult={handleRecordQuizResult}
            onRecordVictory={handleRecordVictory}
            onUpdateSettings={handleUpdateSettings}
            onNextLevel={handleNextLevel}
            onReplay={handleReplay}
            onOpenWrongBook={() => setScreen('wrongbook')}
            onExitHome={() => setScreen('home')}
          />
        )}

        {screen === 'wrongbook' && (
          <WrongBookScreen
            save={save}
            onRemoveRecord={handleRemoveWrongRecord}
            onStartWrongTraining={handleStartWrongTraining}
            onBackHome={() => setScreen('home')}
          />
        )}
      </div>
    </div>
  );
};

export default App;

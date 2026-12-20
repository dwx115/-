import type { TvKeyAction } from '../types';

declare global {
  interface Window {
    __onTvKey?: (action: string) => boolean;
    AndroidTTS?: {
      speak?: (text: string, lang: string) => void;
      stop?: () => void;
    };
  }
}

export type TvKeyHandler = (action: TvKeyAction) => boolean;

const handlers: TvKeyHandler[] = [];

const VALID_ACTIONS = new Set<string>([
  'up',
  'down',
  'left',
  'right',
  'ok',
  'back',
  'menu',
  'quiz',
  'ult',
  'shovel',
  'digit1',
  'digit2',
  'digit3',
  'digit4',
  'digit5',
  'digit6',
  'digit7',
]);

export function mapKeyboardEventToTvAction(e: KeyboardEvent): TvKeyAction | null {
  const key = e.key;
  const code = e.code;
  const legacyKeyCode = e.keyCode || e.which;

  if (key === 'ArrowUp' || legacyKeyCode === 19) return 'up';
  if (key === 'ArrowDown' || legacyKeyCode === 20) return 'down';
  if (key === 'ArrowLeft' || legacyKeyCode === 21) return 'left';
  if (key === 'ArrowRight' || legacyKeyCode === 22) return 'right';

  if (
    key === 'Enter' ||
    code === 'NumpadEnter' ||
    key === ' ' ||
    code === 'Space' ||
    legacyKeyCode === 23 ||
    legacyKeyCode === 66
  ) {
    return 'ok';
  }

  if (key === 'Escape' || key === 'Backspace' || key === 'GoBack' || legacyKeyCode === 4) {
    return 'back';
  }

  if (key === 'ContextMenu' || key === 'm' || key === 'M' || legacyKeyCode === 82) {
    return 'menu';
  }

  if (key === 'F1' || key === 'q' || key === 'Q') return 'quiz';
  if (key === 'F2' || key === 'e' || key === 'E') return 'ult';
  if (key === 'x' || key === 'X') return 'shovel';

  if (key >= '1' && key <= '7') {
    return (`digit${key}`) as TvKeyAction;
  }

  return null;
}

export function dispatchTvAction(action: TvKeyAction): boolean {
  for (let i = handlers.length - 1; i >= 0; i--) {
    const handler = handlers[i];
    try {
      if (handler(action)) {
        return true;
      }
    } catch {
      // Ignore faulty handler
    }
  }
  return false;
}

export function registerTvKeyHandler(handler: TvKeyHandler): () => void {
  handlers.push(handler);
  return () => {
    const idx = handlers.lastIndexOf(handler);
    if (idx !== -1) {
      handlers.splice(idx, 1);
    }
  };
}

let bridgeInstalled = false;

export function installTvInputBridge(): () => void {
  if (typeof window === 'undefined') return () => {};
  if (bridgeInstalled) return () => {};
  bridgeInstalled = true;

  window.__onTvKey = (rawAction: string): boolean => {
    if (!VALID_ACTIONS.has(rawAction)) return false;
    return dispatchTvAction(rawAction as TvKeyAction);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    const tag = (e.target as HTMLElement | null)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;

    const action = mapKeyboardEventToTvAction(e);
    if (!action) return;

    const handled = dispatchTvAction(action);
    if (handled || action === 'up' || action === 'down' || action === 'left' || action === 'right' || action === 'back' || action === 'ok') {
      e.preventDefault();
    }
  };

  window.addEventListener('keydown', onKeyDown, { passive: false });

  return () => {
    window.removeEventListener('keydown', onKeyDown);
    bridgeInstalled = false;
  };
}

export function speakEnglish(text: string, enabled = true): void {
  if (!enabled || !text) return;
  try {
    if (typeof window !== 'undefined' && window.AndroidTTS?.speak) {
      window.AndroidTTS.speak(text, 'en-US');
      return;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined') {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'en-US';
      utter.rate = 0.88;
      utter.pitch = 1.05;
      const voices = window.speechSynthesis.getVoices();
      const enVoice =
        voices.find((v) => v.lang.toLowerCase().startsWith('en-us')) ||
        voices.find((v) => v.lang.toLowerCase().startsWith('en'));
      if (enVoice) utter.voice = enVoice;
      window.speechSynthesis.speak(utter);
    }
  } catch {
    // Safe no-op when TTS is unavailable
  }
}

export function stopSpeech(): void {
  try {
    if (typeof window !== 'undefined' && window.AndroidTTS?.stop) {
      window.AndroidTTS.stop();
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  } catch {
    // Safe no-op
  }
}

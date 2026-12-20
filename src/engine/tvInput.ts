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
  const key = e.key || '';
  const code = e.code || '';
  const legacyKeyCode = e.keyCode || e.which || 0;

  if (key === 'ArrowUp' || key === 'Up' || legacyKeyCode === 19 || legacyKeyCode === 38) return 'up';
  if (key === 'ArrowDown' || key === 'Down' || legacyKeyCode === 20 || legacyKeyCode === 40) return 'down';
  if (key === 'ArrowLeft' || key === 'Left' || legacyKeyCode === 21 || legacyKeyCode === 37) return 'left';
  if (key === 'ArrowRight' || key === 'Right' || legacyKeyCode === 22 || legacyKeyCode === 39) return 'right';

  if (
    key === 'Enter' ||
    code === 'NumpadEnter' ||
    key === ' ' ||
    code === 'Space' ||
    key === 'Select' ||
    key === 'Accept' ||
    key === 'OK' ||
    key === 'Ok' ||
    key === 'DPadCenter' ||
    legacyKeyCode === 13 ||
    legacyKeyCode === 23 ||
    legacyKeyCode === 32 ||
    legacyKeyCode === 66
  ) {
    return 'ok';
  }

  if (
    key === 'Escape' ||
    key === 'Backspace' ||
    key === 'GoBack' ||
    key === 'BrowserBack' ||
    key === 'XF86Back' ||
    legacyKeyCode === 4 ||
    legacyKeyCode === 8 ||
    legacyKeyCode === 27 ||
    legacyKeyCode === 111 ||
    legacyKeyCode === 461
  ) {
    return 'back';
  }

  if (key === 'ContextMenu' || key === 'Menu' || key === 'm' || key === 'M' || legacyKeyCode === 82 || legacyKeyCode === 93) {
    return 'menu';
  }

  if (key === 'F1' || key === 'q' || key === 'Q' || legacyKeyCode === 81 || legacyKeyCode === 112) return 'quiz';
  if (key === 'F2' || key === 'e' || key === 'E' || legacyKeyCode === 69 || legacyKeyCode === 113) return 'ult';
  if (key === 'x' || key === 'X' || legacyKeyCode === 88) return 'shovel';

  if (key >= '1' && key <= '7') {
    return (`digit${key}`) as TvKeyAction;
  }
  if (legacyKeyCode >= 49 && legacyKeyCode <= 55) {
    return (`digit${legacyKeyCode - 48}`) as TvKeyAction;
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

  let lastOkTs = 0;

  const onKeyDown = (e: KeyboardEvent) => {
    const tag = (e.target as HTMLElement | null)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;

    const action = mapKeyboardEventToTvAction(e);
    if (!action) return;

    if (
      e.repeat &&
      (action === 'ok' ||
        action === 'back' ||
        action === 'menu' ||
        action === 'quiz' ||
        action === 'ult' ||
        action === 'shovel')
    ) {
      e.preventDefault();
      return;
    }

    // Some Android TV browsers emit both keyCode 23 (DPAD_CENTER) and 13 (Enter) for one OK press
    if (action === 'ok') {
      const now = Date.now();
      if (now - lastOkTs < 65) {
        e.preventDefault();
        return;
      }
      lastOkTs = now;
    }

    // Clear stale DOM focus on buttons when navigating via D-pad so Enter doesn't trigger phantom clicks
    if (action === 'up' || action === 'down' || action === 'left' || action === 'right') {
      const active = document.activeElement as HTMLElement | null;
      if (active && active !== document.body && typeof active.blur === 'function') {
        active.blur();
      }
    }

    const handled = dispatchTvAction(action);
    if (handled || action === 'up' || action === 'down' || action === 'left' || action === 'right' || action === 'back' || action === 'ok') {
      e.preventDefault();
    }
  };

  window.addEventListener('keydown', onKeyDown, true);

  return () => {
    window.removeEventListener('keydown', onKeyDown, true);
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
    if (
      typeof window !== 'undefined' &&
      'speechSynthesis' in window &&
      window.speechSynthesis &&
      typeof window.speechSynthesis.speak === 'function' &&
      typeof SpeechSynthesisUtterance !== 'undefined'
    ) {
      if (typeof window.speechSynthesis.cancel === 'function') {
        window.speechSynthesis.cancel();
      }
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'en-US';
      utter.rate = 0.88;
      utter.pitch = 1.05;
      const voices =
        typeof window.speechSynthesis.getVoices === 'function'
          ? window.speechSynthesis.getVoices()
          : [];
      if (Array.isArray(voices)) {
        const enVoice =
          voices.find((v) => v && typeof v.lang === 'string' && v.lang.toLowerCase().startsWith('en-us')) ||
          voices.find((v) => v && typeof v.lang === 'string' && v.lang.toLowerCase().startsWith('en'));
        if (enVoice) utter.voice = enVoice;
      }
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

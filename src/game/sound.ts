class SoundEngine {
  private ctx: AudioContext | null = null;
  private sfxEnabled = true;
  private bgmEnabled = true;
  private bgmTimer: number | null = null;
  private bgmStep = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  public unlock(): void {
    this.ensureContext();
  }

  public setSettings(opts: { bgmEnabled: boolean; sfxEnabled: boolean }): void {
    this.bgmEnabled = opts.bgmEnabled;
    this.sfxEnabled = opts.sfxEnabled;
    if (!this.bgmEnabled) {
      this.stopBgm();
    }
  }

  private tone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.08,
    endFreq?: number,
    delay = 0
  ): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== undefined) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch {
      // Safe no-op
    }
  }

  public playFocus(): void {
    this.tone(520, 0.045, 'triangle', 0.035, 620);
  }

  public playConfirm(): void {
    this.tone(660, 0.06, 'triangle', 0.06, 880);
  }

  public playPlant(): void {
    this.tone(240, 0.08, 'triangle', 0.09, 420);
    this.tone(480, 0.09, 'sine', 0.07, 660, 0.04);
  }

  public playSun(): void {
    this.tone(780, 0.07, 'sine', 0.07, 1040);
    this.tone(1040, 0.12, 'sine', 0.06, 1320, 0.05);
  }

  public playShoot(): void {
    this.tone(390, 0.06, 'sine', 0.04, 190);
  }

  public playHit(): void {
    this.tone(180, 0.05, 'triangle', 0.045, 95);
  }

  public playMetalHit(): void {
    this.tone(760, 0.055, 'square', 0.035, 420);
  }

  public playFreeze(): void {
    this.tone(920, 0.14, 'sine', 0.05, 580);
  }

  public playExplosion(): void {
    this.tone(130, 0.36, 'sawtooth', 0.14, 38);
    this.tone(90, 0.42, 'triangle', 0.12, 32, 0.03);
  }

  public playMower(): void {
    this.tone(150, 0.25, 'sawtooth', 0.08, 220);
  }

  public playJump(): void {
    this.tone(280, 0.14, 'triangle', 0.08, 690);
    this.tone(520, 0.1, 'sine', 0.05, 860, 0.06);
  }

  public playShieldBreak(): void {
    this.tone(620, 0.09, 'square', 0.06, 220);
    this.tone(360, 0.14, 'sawtooth', 0.06, 120, 0.04);
  }

  public playBossSkill(): void {
    this.tone(140, 0.22, 'sawtooth', 0.08, 95);
    this.tone(180, 0.24, 'triangle', 0.07, 110, 0.09);
  }

  public playCorrect(streak = 1): void {
    const boost = Math.min(6, streak) * 30;
    this.tone(523 + boost, 0.09, 'triangle', 0.09);
    this.tone(659 + boost, 0.09, 'triangle', 0.09, undefined, 0.07);
    this.tone(784 + boost, 0.18, 'triangle', 0.1, undefined, 0.14);
  }

  public playWrong(): void {
    this.tone(310, 0.14, 'sawtooth', 0.07, 230);
    this.tone(220, 0.22, 'sawtooth', 0.07, 160, 0.12);
  }

  public playUlt(): void {
    this.tone(440, 0.08, 'triangle', 0.09, 660);
    this.tone(660, 0.08, 'triangle', 0.09, 880, 0.06);
    this.tone(880, 0.22, 'sine', 0.1, 1320, 0.12);
  }

  public playWave(): void {
    this.tone(220, 0.16, 'sawtooth', 0.08, 196);
    this.tone(196, 0.28, 'sawtooth', 0.09, 146, 0.16);
  }

  public playVictory(): void {
    const notes = [523, 659, 784, 1046];
    notes.forEach((n, idx) => {
      this.tone(n, idx === 3 ? 0.35 : 0.11, 'triangle', 0.1, undefined, idx * 0.11);
    });
  }

  public playDefeat(): void {
    const notes = [392, 349, 311, 247];
    notes.forEach((n, idx) => {
      this.tone(n, idx === 3 ? 0.45 : 0.16, 'sawtooth', 0.07, undefined, idx * 0.16);
    });
  }

  public startBgm(): void {
    if (!this.bgmEnabled || typeof window === 'undefined') return;
    if (this.bgmTimer !== null) return;

    const melody = [392, 440, 494, 587, 494, 440, 392, 330, 392, 440, 523, 587, 659, 587, 523, 440];
    const bass = [196, 0, 247, 0, 220, 0, 196, 0, 175, 0, 220, 0, 262, 0, 220, 0];

    this.bgmTimer = window.setInterval(() => {
      if (!this.bgmEnabled) return;
      const ctx = this.ctx;
      if (!ctx || ctx.state !== 'running') return;
      const idx = this.bgmStep % melody.length;
      this.bgmStep += 1;

      const mFreq = melody[idx];
      const bFreq = bass[idx];
      try {
        const now = ctx.currentTime;
        if (mFreq > 0) {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(mFreq, now);
          gain.gain.setValueAtTime(0.0001, now);
          gain.gain.linearRampToValueAtTime(0.022, now + 0.015);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.26);
        }
        if (bFreq > 0) {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(bFreq, now);
          gain.gain.setValueAtTime(0.0001, now);
          gain.gain.linearRampToValueAtTime(0.018, now + 0.015);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.3);
        }
      } catch {
        // Ignore transient audio issues
      }
    }, 340);
  }

  public stopBgm(): void {
    if (this.bgmTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }
}

export const sound = new SoundEngine();

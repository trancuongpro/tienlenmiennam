class SoundEngine {
  private ctx: AudioContext | null = null;
  private bgTimer: number | null = null;
  private bgStep = 0;
  public enabled = true;

  private getContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setEnabled(val: boolean) {
    this.enabled = val;
    if (!val) {
      this.stopBgMusic();
    } else {
      this.startBgMusic();
    }
  }

  // Cheerful upbeat Casino Lounge / Bossa Groove background loop
  public startBgMusic() {
    if (!this.enabled || typeof window === 'undefined') return;
    if (this.bgTimer !== null) return;

    const ctx = this.getContext();
    if (!ctx) return;

    // Bright C-major / Am7 / Fmaj7 / G7 casino lounge progression
    const bassPattern = [
      130.81, 0, 164.81, 196.0, // C3, E3, G3
      110.0, 0, 130.81, 164.81, // A2, C3, E3
      174.61, 0, 220.0, 261.63, // F3, A3, C4
      196.0, 0, 246.94, 293.66, // G3, B3, D4
    ];

    const melodyPattern = [
      523.25, 0, 659.25, 587.33,
      523.25, 440.0, 0, 523.25,
      698.46, 0, 659.25, 587.33,
      587.33, 659.25, 783.99, 0,
    ];

    const stepMs = 240; // ~125 BPM 8th-note cheerful bounce

    this.bgTimer = window.setInterval(() => {
      if (!this.enabled) return;
      const audioCtx = this.getContext();
      if (!audioCtx || audioCtx.state !== 'running') return;

      const idx = this.bgStep % bassPattern.length;
      const now = audioCtx.currentTime;

      // Soft warm walking bass
      const bassFreq = bassPattern[idx];
      if (bassFreq > 0) {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(bassFreq, now);
        gain.gain.setValueAtTime(0.032, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.21);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.22);
      }

      // Cheerful marimba / lounge chord pluck
      const melFreq = melodyPattern[idx];
      if (melFreq > 0) {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(melFreq, now);
        gain.gain.setValueAtTime(0.022, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.2);
      }

      // Subtle chord pad every 4 steps
      if (idx % 4 === 0) {
        const chordRoots = [261.63, 220.0, 349.23, 392.0];
        const root = chordRoots[Math.floor(idx / 4) % 4];
        [root, root * 1.25, root * 1.5].forEach((f) => {
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(f, now);
          gain.gain.setValueAtTime(0.008, now);
          gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.45);
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          osc.start(now);
          osc.stop(now + 0.46);
        });
      }

      this.bgStep++;
    }, stepMs);
  }

  public stopBgMusic() {
    if (this.bgTimer !== null) {
      window.clearInterval(this.bgTimer);
      this.bgTimer = null;
    }
  }

  playDealCard() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(190, now + 0.045);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  playCardSnap() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(280, now);
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.08);
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.09);
  }

  playCardSelect() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(660, now + 0.045);
    gain.gain.setValueAtTime(0.07, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  playPass() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.12);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  playChop() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [160, 240, 380].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now + idx * 0.04);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.4, now + idx * 0.04 + 0.14);
      gain.gain.setValueAtTime(0.11, now + idx * 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.04 + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.04);
      osc.stop(now + idx * 0.04 + 0.19);
    });
  }

  // Hearty 3-second Laughing Sound for 1st Place (Nhất + Mèo Cười)
  playLaughingCat() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Play "Ha-Ha-Ha-Ha-Ha-Ha!" rhythmic joyful laugh bursts across ~2.8s
    const bursts = [
      { t: 0.0, f: 520 },
      { t: 0.2, f: 640 },
      { t: 0.4, f: 560 },
      { t: 0.6, f: 700 },
      { t: 0.85, f: 540 },
      { t: 1.05, f: 660 },
      { t: 1.25, f: 580 },
      { t: 1.5, f: 740 },
      { t: 1.8, f: 600 },
      { t: 2.05, f: 780 },
      { t: 2.35, f: 880 },
    ];
    bursts.forEach((b) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(b.f, now + b.t);
      osc.frequency.exponentialRampToValueAtTime(b.f * 1.18, now + b.t + 0.07);
      osc.frequency.exponentialRampToValueAtTime(b.f * 0.85, now + b.t + 0.15);
      gain.gain.setValueAtTime(0.13, now + b.t);
      gain.gain.exponentialRampToValueAtTime(0.001, now + b.t + 0.16);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + b.t);
      osc.stop(now + b.t + 0.17);
    });
  }

  // Distinct cheerful sound for 2nd Place (Nhì)
  playSecondPlace() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [440, 554.37, 659.25, 554.37, 659.25, 880];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.11);
      gain.gain.setValueAtTime(0.11, now + idx * 0.11);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.11 + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.11);
      osc.stop(now + idx * 0.11 + 0.23);
    });
  }

  // Losing / Sad Trombone Sound for 4th Place (Tư)
  playSadLose() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [
      { f: 311.13, t: 0.0, d: 0.25 },
      { f: 293.66, t: 0.28, d: 0.25 },
      { f: 277.18, t: 0.56, d: 0.25 },
      { f: 261.63, t: 0.84, d: 0.65 },
    ];
    notes.forEach((n) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(n.f, now + n.t);
      if (n.d > 0.5) {
        osc.frequency.linearRampToValueAtTime(n.f * 0.88, now + n.t + n.d);
      }
      gain.gain.setValueAtTime(0.075, now + n.t);
      gain.gain.exponentialRampToValueAtTime(0.001, now + n.t + n.d);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + n.t);
      osc.stop(now + n.t + n.d + 0.02);
    });
  }

  // Round Summary Fanfare Sound
  playSummaryFanfare() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.09);
      gain.gain.setValueAtTime(0.13, now + idx * 0.09);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.09 + 0.42);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.09);
      osc.stop(now + idx * 0.09 + 0.44);
    });
  }

  playWin() {
    this.playSummaryFanfare();
  }

  playCoin() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [1174.66, 1567.98].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.06);
      gain.gain.setValueAtTime(0.08, now + idx * 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.06 + 0.16);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.06);
      osc.stop(now + idx * 0.06 + 0.17);
    });
  }

  // Dramatic 3-second Thunder & Electric Lightning Storm FX on Chop!
  playThunderChop() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // 1. White-noise filtered thunder crack + deep rolling rumble across ~2.8s
    const bufferSize = Math.floor(ctx.sampleRate * 2.8);
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2200, now);
    filter.frequency.exponentialRampToValueAtTime(140, now + 0.55);
    filter.frequency.setValueAtTime(950, now + 0.65);
    filter.frequency.exponentialRampToValueAtTime(95, now + 2.6);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.26, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.06, now + 0.5);
    noiseGain.gain.setValueAtTime(0.22, now + 0.65);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 2.75);

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 2.78);

    // 2. Electric high-voltage snap zaps
    [0.0, 0.28, 0.65, 1.15].forEach((offset) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(1480, now + offset);
      osc.frequency.exponentialRampToValueAtTime(110, now + offset + 0.14);
      gain.gain.setValueAtTime(0.11, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.15);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.16);
    });
  }

  playGrumpyPass() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [240, 175].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.09);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.78, now + idx * 0.09 + 0.1);
      gain.gain.setValueAtTime(0.08, now + idx * 0.09);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.09 + 0.11);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.09);
      osc.stop(now + idx * 0.09 + 0.12);
    });
  }

  playHappyPlay() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.045);
      gain.gain.setValueAtTime(0.06, now + idx * 0.045);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.045 + 0.14);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.045);
      osc.stop(now + idx * 0.045 + 0.15);
    });
  }

  playChatPop(isMale: boolean) {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const base = isMale ? 340 : 540;
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(base * 1.25, now + 0.06);
    gain.gain.setValueAtTime(0.045, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.09);
  }
}

export const soundEngine = new SoundEngine();

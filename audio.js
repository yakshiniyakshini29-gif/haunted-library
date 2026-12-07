/* ============================================================
   HAUNTED LIBRARY — Procedural Web Audio Horror Sound Engine
   Zero external audio assets required; runs cleanly offline & on Android Chrome.
   ============================================================ */

class HorrorAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.enabled = true;
    this.volume = 0.75;
    this.musicRunning = false;
    this.droneNodes = [];
    this.heartbeatTimer = 0;
    this.chimeTimer = 4;
    this.noiseBuffer = null;
  }

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    this.ctx = new AudioCtx();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.enabled ? this.volume : 0;
    this.master.connect(this.ctx.destination);
    this._createNoiseBuffer();
  }

  _createNoiseBuffer() {
    if (!this.ctx) return;
    const len = this.ctx.sampleRate * 2;
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buf;
  }

  setEnabled(on) {
    this.enabled = !!on;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.enabled ? this.volume : 0, this.ctx.currentTime, 0.04);
    }
  }

  setVolume(v) {
    this.volume = Math.max(0, Math.min(1, v));
    if (this.master && this.ctx && this.enabled) {
      this.master.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.04);
    }
  }

  startAmbient() {
    this.init();
    if (!this.ctx || this.musicRunning) return;
    this.musicRunning = true;

    // Deep ominous dark-drone oscillators (D1 + A1 + F2 subtle)
    const freqs = [36.71, 55.0, 73.42];
    freqs.forEach((f, idx) => {
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc.type = idx === 0 ? 'sawtooth' : 'triangle';
      osc.frequency.value = f;

      // Subtle slow detune LFO
      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      lfo.frequency.value = 0.08 + idx * 0.04;
      lfoGain.gain.value = 1.2;
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      lfo.start();

      filter.type = 'lowpass';
      filter.frequency.value = idx === 0 ? 130 : 210;

      gain.gain.value = idx === 0 ? 0.14 : 0.07;

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.master);
      osc.start();

      this.droneNodes.push(osc, lfo, gain);
    });
  }

  updateAmbient(dt, dangerLevel, isPlaying) {
    if (!this.ctx || !this.enabled || !isPlaying) return;

    // Occasional eerie background music chime/piano note
    this.chimeTimer -= dt;
    if (this.chimeTimer <= 0) {
      this.chimeTimer = 4.5 + Math.random() * 5.5;
      this._playEerieNote();
    }

    // Dynamic heartbeat when danger > 0.12
    if (dangerLevel > 0.12) {
      this.heartbeatTimer -= dt;
      const interval = Math.max(0.32, 1.05 - dangerLevel * 0.72);
      if (this.heartbeatTimer <= 0) {
        this.heartbeatTimer = interval;
        this.playHeartbeat(0.18 + dangerLevel * 0.45);
      }
    } else {
      this.heartbeatTimer = 0.1;
    }
  }

  _playEerieNote() {
    if (!this.ctx || !this.enabled) return;
    // D harmonic minor notes
    const scale = [293.66, 311.13, 349.23, 440.0, 466.16, 554.37, 587.33];
    const freq = scale[Math.floor(Math.random() * scale.length)];
    const t = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, t);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.992, t + 2.4);

    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.06, t + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.0008, t + 2.6);

    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t);
    osc.stop(t + 2.7);
  }

  playHeartbeat(strength = 0.4) {
    if (!this.ctx || !this.enabled) return;
    const t = this.ctx.currentTime;
    const thump = (offset, amp) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(72, t + offset);
      osc.frequency.exponentialRampToValueAtTime(34, t + offset + 0.13);
      gain.gain.setValueAtTime(0.001, t + offset);
      gain.gain.linearRampToValueAtTime(amp, t + offset + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + offset + 0.16);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(t + offset);
      osc.stop(t + offset + 0.17);
    };
    thump(0, strength);
    thump(0.16, strength * 0.72);
  }

  playFootstep() {
    if (!this.ctx || !this.enabled || !this.noiseBuffer) return;
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 180 + Math.random() * 90;
    filter.Q.value = 1.6;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.11, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.075);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    src.start(t);
    src.stop(t + 0.08);
  }

  playJump() {
    if (!this.ctx || !this.enabled) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(140, t);
    osc.frequency.exponentialRampToValueAtTime(260, t + 0.14);
    gain.gain.setValueAtTime(0.1, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t);
    osc.stop(t + 0.17);
  }

  playClick() {
    if (!this.ctx || !this.enabled) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(920, t);
    osc.frequency.exponentialRampToValueAtTime(320, t + 0.03);
    gain.gain.setValueAtTime(0.09, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.035);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t);
    osc.stop(t + 0.04);
  }

  playHide(entering) {
    if (!this.ctx || !this.enabled || !this.noiseBuffer) return;
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(entering ? 520 : 340, t);
    filter.frequency.exponentialRampToValueAtTime(entering ? 240 : 620, t + 0.22);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.14, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    src.start(t);
    src.stop(t + 0.25);
  }

  playDoorCreak() {
    if (!this.ctx || !this.enabled) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(115, t);
    osc.frequency.linearRampToValueAtTime(165, t + 0.22);
    osc.frequency.linearRampToValueAtTime(92, t + 0.58);

    filter.type = 'bandpass';
    filter.frequency.value = 460;
    filter.Q.value = 6;

    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.18, t + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.65);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    osc.start(t);
    osc.stop(t + 0.68);
  }

  playPickup() {
    if (!this.ctx || !this.enabled) return;
    const t = this.ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((f, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = f;
      gain.gain.setValueAtTime(0.001, t + i * 0.055);
      gain.gain.linearRampToValueAtTime(0.14, t + i * 0.055 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + i * 0.055 + 0.28);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(t + i * 0.055);
      osc.stop(t + i * 0.055 + 0.3);
    });
  }

  playWhisper() {
    if (!this.ctx || !this.enabled || !this.noiseBuffer) return;
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1100, t);
    filter.frequency.linearRampToValueAtTime(1850, t + 0.4);
    filter.frequency.linearRampToValueAtTime(750, t + 0.9);
    filter.Q.value = 5.5;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.16, t + 0.2);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.95);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    src.start(t);
    src.stop(t + 1.0);
  }

  playScare() {
    if (!this.ctx || !this.enabled) return;
    const t = this.ctx.currentTime;
    // Dissonant shriek + sub boom
    [110, 415.3, 440, 622.25].forEach((f, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = idx === 0 ? 'sine' : 'sawtooth';
      osc.frequency.setValueAtTime(f, t);
      osc.frequency.exponentialRampToValueAtTime(f * (idx === 0 ? 0.5 : 1.08), t + 0.55);
      gain.gain.setValueAtTime(idx === 0 ? 0.32 : 0.11, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.6);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(t);
      osc.stop(t + 0.62);
    });
  }

  playHurt() {
    if (!this.ctx || !this.enabled) return;
    this.playScare();
  }

  playPuzzleSolved() {
    if (!this.ctx || !this.enabled) return;
    const t = this.ctx.currentTime;
    [392, 493.88, 587.33, 783.99].forEach((f, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = f;
      gain.gain.setValueAtTime(0.001, t + i * 0.08);
      gain.gain.linearRampToValueAtTime(0.16, t + i * 0.08 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t + i * 0.08 + 0.45);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(t + i * 0.08);
      osc.stop(t + i * 0.08 + 0.48);
    });
  }

  playGameOver() {
    if (!this.ctx || !this.enabled) return;
    const t = this.ctx.currentTime;
    [220, 196, 164.81, 110].forEach((f, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 500;
      osc.frequency.value = f;
      gain.gain.setValueAtTime(0.001, t + i * 0.24);
      gain.gain.linearRampToValueAtTime(0.16, t + i * 0.24 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, t + i * 0.24 + 0.6);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.master);
      osc.start(t + i * 0.24);
      osc.stop(t + i * 0.24 + 0.65);
    });
  }

  playVictory() {
    if (!this.ctx || !this.enabled) return;
    const t = this.ctx.currentTime;
    [293.66, 369.99, 440, 587.33, 739.99].forEach((f, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = f;
      gain.gain.setValueAtTime(0.001, t + i * 0.12);
      gain.gain.linearRampToValueAtTime(0.18, t + i * 0.12 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, t + i * 0.12 + 0.85);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(t + i * 0.12);
      osc.stop(t + i * 0.12 + 0.9);
    });
  }
}

window.HorrorAudio = HorrorAudio;

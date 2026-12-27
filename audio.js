/**
 * REGICIDE — Procedural Dark-Renaissance Web Audio Engine
 * Synthesizes Toledo steel rapier slashes, ringing parry ripostes,
 * thunderous black-powder flintlock shots, powder-keg detonations,
 * bronze cathedral war bells, coin pouches, and rain ambiance.
 */
class RegicideAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.master = null;
    this.noiseBuffer = null;
    this.rainNodes = null;
  }

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    this.ctx = new AudioCtx();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.44;
    this.master.connect(this.ctx.destination);

    const len = this.ctx.sampleRate * 2;
    this.noiseBuffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = this.noiseBuffer.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : 0.44, this.ctx.currentTime, 0.04);
    }
    return this.muted;
  }

  startRainAmbience() {
    this.init();
    if (!this.ctx || this.rainNodes) return;
    const now = this.ctx.currentTime;

    // Gentle cathedral night rain hiss
    const rain = this.ctx.createBufferSource();
    rain.buffer = this.noiseBuffer;
    rain.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1150, now);
    filter.Q.setValueAtTime(0.7, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.045, now);

    // Somber cello-like dark drone (D2 = 73.42 Hz)
    const drone = this.ctx.createOscillator();
    drone.type = 'triangle';
    drone.frequency.setValueAtTime(73.42, now);

    const droneFilter = this.ctx.createBiquadFilter();
    droneFilter.type = 'lowpass';
    droneFilter.frequency.setValueAtTime(160, now);

    const droneGain = this.ctx.createGain();
    droneGain.gain.setValueAtTime(0.09, now);

    rain.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);

    drone.connect(droneFilter);
    droneFilter.connect(droneGain);
    droneGain.connect(this.master);

    rain.start(now);
    drone.start(now);
    this.rainNodes = { rain, drone };
  }

  stopRainAmbience() {
    if (!this.rainNodes) return;
    try {
      this.rainNodes.rain.stop();
      this.rainNodes.drone.stop();
    } catch (_) {}
    this.rainNodes = null;
  }

  playRapierSlash() {
    this.init();
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;

    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1400, now);
    filter.frequency.exponentialRampToValueAtTime(3400, now + 0.08);
    filter.Q.setValueAtTime(3.2, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    src.start(now, Math.random() * 0.5, 0.12);
  }

  playSteelHit() {
    this.init();
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(65, now + 0.12);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.28, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

    osc.connect(gain);
    gain.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  playParryClang() {
    this.init();
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;

    // Ringing Toledo steel harmonics
    [1380, 2190, 3140].forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.97, now + 0.42);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.22 / (i + 1), now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.44);

      osc.connect(gain);
      gain.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.45);
    });
  }

  playFlintlock(isEnemy = false) {
    this.init();
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;

    // 1. Flint pan crack + black-powder thunder
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(isEnemy ? 1600 : 2400, now);
    filter.frequency.exponentialRampToValueAtTime(190, now + 0.38);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(isEnemy ? 0.28 : 0.52, now);
    gain.gain.exponentialRampToValueAtTime(0.002, now + 0.42);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    noise.start(now, 0, 0.44);

    // 2. Sub-bass chest punch
    const sub = this.ctx.createOscillator();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(135, now);
    sub.frequency.exponentialRampToValueAtTime(36, now + 0.22);

    const subGain = this.ctx.createGain();
    subGain.gain.setValueAtTime(isEnemy ? 0.2 : 0.4, now);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);

    sub.connect(subGain);
    subGain.connect(this.master);
    sub.start(now);
    sub.stop(now + 0.25);
  }

  playExplosion() {
    this.init();
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;

    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(950, now);
    filter.frequency.exponentialRampToValueAtTime(80, now + 0.85);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.6, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.9);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    noise.start(now, 0, 0.92);
  }

  playCathedralBell() {
    this.init();
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;

    // Deep bronze cathedral war bell partials (D3 + minor overtone)
    const partials = [
      { f: 146.83, g: 0.34, d: 1.7 },
      { f: 293.66, g: 0.2, d: 1.35 },
      { f: 349.23, g: 0.16, d: 1.1 },
      { f: 587.33, g: 0.1, d: 0.75 }
    ];

    partials.forEach(p => {
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(p.f, now);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(p.g, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + p.d);

      osc.connect(gain);
      gain.connect(this.master);
      osc.start(now);
      osc.stop(now + p.d + 0.05);
    });
  }

  playGoldCoins() {
    this.init();
    if (!this.ctx || this.muted) return;
    [1174.66, 1567.98, 2093.0].forEach((freq, idx) => {
      const t = this.ctx.currentTime + idx * 0.045;
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.15, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);

      osc.connect(gain);
      gain.connect(this.master);
      osc.start(t);
      osc.stop(t + 0.2);
    });
  }
}

window.regicideAudio = new RegicideAudio();

// ============================================================
// WALDWACHT — Prozedurale Audio-Engine (WebAudio, keine Assets)
// Wind, Vögel, Grillen, Feuer, Funk, UI, Nacht-Drone
// ============================================================

class AudioSys {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.windGain = null;
    this.crackleGain = null;
    this.mysteryGain = null;
    this.enabled = false;
  }

  init() {
    if (this.ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.7;
    this.master.connect(this.ctx.destination);

    this._buildNoiseBuffer();
    this._buildWind();
    this._buildCrackle();
    this._buildMystery();
    this.enabled = true;
  }

  _buildNoiseBuffer() {
    const len = this.ctx.sampleRate * 2;
    this.noiseBuffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = this.noiseBuffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  }

  _noiseSource() {
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;
    return src;
  }

  _buildWind() {
    const src = this._noiseSource();
    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 320;
    filter.Q.value = 0.6;

    const gain = this.ctx.createGain();
    gain.gain.value = 0.05;

    // Langsames Schwanken der Windstärke
    const lfo = this.ctx.createOscillator();
    lfo.frequency.value = 0.07;
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.value = 0.025;
    lfo.connect(lfoGain);
    lfoGain.connect(gain.gain);

    const lfo2 = this.ctx.createOscillator();
    lfo2.frequency.value = 0.19;
    const lfo2Gain = this.ctx.createGain();
    lfo2Gain.gain.value = 140;
    lfo2.connect(lfo2Gain);
    lfo2Gain.connect(filter.frequency);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    src.start();
    lfo.start();
    lfo2.start();
    this.windGain = gain;
  }

  _buildCrackle() {
    const src = this._noiseSource();
    const filter = this.ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 1400;
    filter.Q.value = 1.2;
    const gain = this.ctx.createGain();
    gain.gain.value = 0;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    src.start();
    this.crackleGain = gain;
  }

  _buildMystery() {
    const o1 = this.ctx.createOscillator();
    o1.type = "sine";
    o1.frequency.value = 55;
    const o2 = this.ctx.createOscillator();
    o2.type = "sine";
    o2.frequency.value = 82.7;
    const gain = this.ctx.createGain();
    gain.gain.value = 0;
    o1.connect(gain);
    o2.connect(gain);
    gain.connect(this.master);
    o1.start();
    o2.start();
    this.mysteryGain = gain;
  }

  setWind(v)      { if (this.windGain) this.windGain.gain.setTargetAtTime(0.03 + v * 0.05, this.ctx.currentTime, 1.5); }
  setCrackle(v)   { if (this.crackleGain) this.crackleGain.gain.setTargetAtTime(Math.min(0.25, v), this.ctx.currentTime, 0.3); }
  setMystery(v)   { if (this.mysteryGain) this.mysteryGain.gain.setTargetAtTime(Math.min(0.06, v), this.ctx.currentTime, 2.0); }

  _blip(freq, dur, type, vol, slideTo) {
    if (!this.enabled) return;
    const o = this.ctx.createOscillator();
    o.type = type || "sine";
    o.frequency.value = freq;
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, this.ctx.currentTime + dur);
    const g = this.ctx.createGain();
    g.gain.value = vol || 0.15;
    g.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + dur);
    o.connect(g);
    g.connect(this.master);
    o.start();
    o.stop(this.ctx.currentTime + dur + 0.02);
  }

  click()      { this._blip(880, 0.05, "square", 0.05); }
  beep()       { this._blip(1240, 0.12, "sine", 0.12, 620); }
  buy()        { this._blip(520, 0.1, "triangle", 0.12); setTimeout(() => this._blip(780, 0.14, "triangle", 0.12), 90); }
  money()      { this._blip(980, 0.08, "sine", 0.1); setTimeout(() => this._blip(1320, 0.1, "sine", 0.08), 70); }
  deny()       { this._blip(160, 0.18, "square", 0.08); }
  page()       { this._blip(300, 0.2, "triangle", 0.06, 220); }

  // Vogel-Schlag (Tag)
  bird() {
    if (!this.enabled) return;
    const base = 1800 + Math.random() * 1400;
    const n = 2 + Math.floor(Math.random() * 3);
    for (let i = 0; i < n; i++) {
      setTimeout(() => this._blip(base + Math.random() * 500, 0.09, "sine", 0.03, base + 700), i * 130);
    }
  }

  // Grillen (Nacht)
  cricket() {
    if (!this.enabled) return;
    for (let i = 0; i < 3; i++) {
      setTimeout(() => this._blip(4200 + Math.random() * 300, 0.04, "square", 0.012), i * 70);
    }
  }

  // Funk-Statik vor Text
  static() {
    if (!this.enabled) return;
    const src = this._noiseSource();
    const filter = this.ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 1800;
    filter.Q.value = 0.8;
    const g = this.ctx.createGain();
    g.gain.value = 0.09;
    g.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.5);
    src.connect(filter);
    filter.connect(g);
    g.connect(this.master);
    src.start();
    src.stop(this.ctx.currentTime + 0.55);
  }

  // Abwurf des Löschflugzeugs
  drop() {
    if (!this.enabled) return;
    this._blip(220, 0.6, "sawtooth", 0.08, 90);
  }

  // Tag/Nacht-Übergangs-Gong
  gong(night) {
    if (!this.enabled) return;
    this._blip(night ? 130 : 260, 1.2, "sine", 0.1, night ? 98 : 195);
  }
}

window.AUDIO = new AudioSys();

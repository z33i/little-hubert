'use strict';
// All sound is synthesised: no audio files. Starts on the first click (browsers require it).

const sound = {
  ctx: null, music: 0.6, sfx: 0.8, muted: false,
  next: 0, step: 0, under: 0, rain: 0, night: 0, fall: 0, fest: 0,

  start() {
    if (this.ctx) { this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const a = this.ctx = new AC();
    this.master = a.createGain();
    this.master.connect(a.destination);

    this.musicGain = a.createGain();
    this.musicLP = a.createBiquadFilter(); this.musicLP.type = 'lowpass'; this.musicLP.frequency.value = 5000;
    this.musicGain.connect(this.musicLP); this.musicLP.connect(this.master);
    // Soft echo instead of a heavy reverb
    const d = a.createDelay(1.5); d.delayTime.value = 0.42;
    const fb = a.createGain(); fb.gain.value = 0.36;
    const wet = a.createGain(); wet.gain.value = 0.4;
    this.musicGain.connect(d); d.connect(fb); fb.connect(d); d.connect(wet); wet.connect(this.musicLP);

    this.sfxGain = a.createGain(); this.sfxGain.connect(this.master);

    const len = a.sampleRate * 3, buf = a.createBuffer(1, len, a.sampleRate), ch = buf.getChannelData(0);
    let b = 0;
    for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; b = (b + 0.03 * w) / 1.03; ch[i] = b * 3.2 + w * 0.06; }
    this.noise = buf;
    this.river = this.loop('lowpass', 520);
    this.rainN = this.loop('highpass', 2600);
    this.fallN = this.loop('bandpass', 700);
    this.jetN = this.loop('bandpass', 2100);
    this.next = a.currentTime + 0.3;
    this.apply();
  },
  loop(type, freq) {
    const a = this.ctx, s = a.createBufferSource(); s.buffer = this.noise; s.loop = true;
    const f = a.createBiquadFilter(); f.type = type; f.frequency.value = freq;
    const g = a.createGain(); g.gain.value = 0;
    s.connect(f); f.connect(g); g.connect(this.sfxGain); s.start(0, Math.random() * 2);
    return { f, g };
  },
  apply() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.master.gain.setTargetAtTime(this.muted ? 0 : 1, t, 0.05);
    this.musicGain.gain.setTargetAtTime(this.music * 0.5, t, 0.1);
    this.sfxGain.gain.setTargetAtTime(this.sfx, t, 0.1);
  },

  tone(f, dur, { type = 'sine', vol = 0.2, when = 0, slide = 0, dest, attack = 0.006 } = {}) {
    if (!this.ctx) return;
    const a = this.ctx, t = a.currentTime + when, o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f * slide), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest || this.sfxGain); o.start(t); o.stop(t + dur + 0.05);
  },
  hiss(dur, freq, vol, when = 0, type = 'bandpass') {
    if (!this.ctx) return;
    const a = this.ctx, t = a.currentTime + when, s = a.createBufferSource(); s.buffer = this.noise;
    const f = a.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(freq, t);
    f.frequency.exponentialRampToValueAtTime(Math.max(80, freq * 0.35), t + dur);
    const g = a.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(this.sfxGain); s.start(t, Math.random() * 2); s.stop(t + dur + 0.05);
  },

  // Kalimba-like pluck
  pluck(f, vol, when = 0, dest) {
    this.tone(f, 1.5, { type: 'sine', vol, when, dest });
    this.tone(f * 2.99, 0.22, { type: 'sine', vol: vol * 0.22, when, dest });
    this.tone(f * 2, 0.7, { type: 'triangle', vol: vol * 0.16, when, dest });
  },

  play(name, p = 1) {
    if (!this.ctx) return;
    switch (name) {
      case 'splash': this.hiss(0.5, 1300, 0.5 * p); this.hiss(0.25, 3200, 0.14 * p); break;
      case 'dash': this.hiss(0.3, 800, 0.35); this.tone(240, 0.2, { slide: 1.8, vol: 0.05 }); break;
      case 'squirt': this.hiss(0.16, 2600, 0.3); this.tone(380, 0.12, { slide: 1.9, vol: 0.05 }); break;
      case 'toc': this.tone(760, 0.05, { type: 'triangle', vol: 0.1, slide: 0.7 }); break;
      case 'bonk': this.tone(210, 0.2, { type: 'triangle', vol: 0.2, slide: 0.55 }); this.tone(880, 0.25, { vol: 0.04, when: 0.06 }); break;
      case 'boing': this.tone(210 * p, 0.34, { vol: 0.16, slide: 2.3 }); this.tone(420 * p, 0.2, { vol: 0.05, slide: 1.8, when: 0.05 }); break;
      case 'whale': this.tone(150, 1.9, { vol: 0.14, slide: 1.7, attack: 0.4 }); this.tone(226, 1.6, { vol: 0.06, slide: 0.7, when: 0.9, attack: 0.4 }); this.hiss(1.4, 1800, 0.12, 0.2); break;
      case 'jump': this.tone(300, 0.14, { slide: 1.6, vol: 0.07 }); break;
      case 'step': this.hiss(0.06, 420, 0.1); break;
      case 'catch': [523, 784, 1047].forEach((f, i) => this.pluck(f, 0.15, i * 0.07)); this.hiss(0.15, 1600, 0.2); break;
      case 'pickup': this.pluck(660 * p, 0.14); this.pluck(880 * p, 0.1, 0.06); break;
      case 'pop': this.tone(700 * p, 0.09, { slide: 2, vol: 0.13 }); break;
      case 'task': [523, 659, 784, 1047, 1319].forEach((f, i) => this.pluck(f, 0.14, i * 0.09)); break;
      case 'newfish': [587, 740, 880, 1175].forEach((f, i) => this.pluck(f, 0.14, i * 0.1)); break;
      case 'build': [0, 0.13, 0.26].forEach(w => { this.hiss(0.08, 900, 0.5, w); this.tone(170, 0.1, { vol: 0.16, when: w, slide: 0.6 }); });
        [392, 523, 659, 784].forEach((f, i) => this.pluck(f, 0.14, 0.45 + i * 0.1)); break;
      case 'level': [392, 494, 587, 784, 988, 1175].forEach((f, i) => this.pluck(f, 0.15, i * 0.11)); break;
      case 'talk': for (let i = 0; i < 3; i++) this.tone(260 * p * rand(0.9, 1.2), 0.07, { type: 'triangle', vol: 0.08, when: i * 0.075 }); break;
      case 'peep': this.tone(1500, 0.09, { slide: 1.35, vol: 0.05 }); this.tone(1600, 0.09, { slide: 1.35, vol: 0.05, when: 0.12 }); break;
      case 'squeak': this.tone(900, 0.12, { slide: 1.5, vol: 0.06, type: 'triangle' }); break;
      case 'whee': this.tone(420, 0.9, { slide: 2.6, vol: 0.07, type: 'triangle' }); break;
      case 'ui': this.tone(520, 0.07, { vol: 0.07 }); break;
      case 'no': this.tone(220, 0.14, { vol: 0.08, slide: 0.8 }); break;
      case 'chime': [1047, 1319, 1568, 1760, 2093].forEach((f, i) => this.pluck(f * rand(0.998, 1.002), 0.07, i * 0.12)); break;
      case 'sleep': [523, 440, 349, 262].forEach((f, i) => this.pluck(f, 0.12, i * 0.3)); break;
    }
  },

  // Slow generative music: warm chords with a wandering pentatonic melody.
  CHORDS: [[130.8, 196, 246.9, 329.6], [110, 164.8, 196, 261.6], [87.3, 174.6, 220, 329.6], [98, 196, 246.9, 293.7]],
  SCALE: [261.6, 293.7, 329.6, 392, 440, 523.3, 587.3, 659.3, 784],
  note: 4,
  update(dt) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.river.g.gain.setTargetAtTime(this.under ? 0.12 : 0.17, t, 0.3);
    this.river.f.frequency.setTargetAtTime(this.under ? 170 : 620, t, 0.2);
    this.rainN.g.gain.setTargetAtTime(this.rain * (this.under ? 0.03 : 0.28), t, 0.5);
    this.fallN.g.gain.setTargetAtTime(this.fall * 0.5, t, 0.3);
    this.jetN.g.gain.setTargetAtTime((this.jet || 0) * 0.42, t, 0.04);
    this.jetN.f.frequency.setTargetAtTime(this.under ? 500 : 2100 + Math.sin(t * 9) * 250, t, 0.05);
    this.musicLP.frequency.setTargetAtTime(this.under ? 900 : 5200, t, 0.25);
    if (this.next < t - 1) this.next = t + 0.1; // after the app slept
    while (this.next < t + 0.25) {
      const beat = this.fest > 0.35 ? 0.25 : this.night > 0.5 ? 0.46 : 0.38, when = Math.max(0, this.next - t), s = this.step % 16;
      const chord = this.CHORDS[Math.floor(this.step / 16) % 4], g = this.musicGain;
      if (s === 0) chord.forEach((f, i) => this.tone(f, beat * 17, { type: 'sine', vol: 0.075, when: when + i * 0.03, dest: g, attack: 1.1 }));
      if (s % 4 === 0) this.pluck(chord[(s / 4) % 4], 0.11, when, g);
      const density = this.fest > 0.35 ? 0.8 : this.night > 0.5 ? 0.24 : 0.36;
      if (this.fest > 0.35 && s % 2 === 0) { this.pluck(chord[[0, 2, 1, 3, 2, 1, 3, 2][s / 2]] * 2, 0.08 * this.fest, when, g); if (s % 4 === 2) this.hiss(0.05, 5200, 0.05 * this.fest, when); }
      if (Math.random() < (s % 2 ? density * 0.6 : density)) {
        this.note = clamp(this.note + pick([-2, -1, -1, 1, 1, 2]), 0, this.SCALE.length - 1);
        this.pluck(this.SCALE[this.note], 0.13, when, g);
      }
      this.next += beat; this.step++;
    }
  },
};

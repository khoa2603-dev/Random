export class SoundEngine {
  constructor() {
    this.enabled = true;
    this.ctx = null;
    this.master = null;
    this.sfxBus = null;
    this.voiceBus = null;
    this.musicBus = null;
    this.noiseBuf = null;
    this.tension = 0;
    this.musicOn = false;
    this.musicTimer = null;
    this.musicStep = 0;
    this.musicNext = 0;
    this.rollTimer = null;
    this.buffers = new Map();
    this.missing = new Set();
  }

  setEnabled(flag) {
    this.enabled = !!flag;
    if (!this.enabled) this.stopAll();
  }

  wake() {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -16;
      comp.ratio.value = 4;
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.88;
      this.master.connect(comp);
      comp.connect(this.ctx.destination);

      this.sfxBus = this.ctx.createGain();
      this.sfxBus.gain.value = 0.85;
      this.sfxBus.connect(this.master);

      this.voiceBus = this.ctx.createGain();
      this.voiceBus.gain.value = 1.05;
      this.voiceBus.connect(this.master);

      this.musicBus = this.ctx.createGain();
      this.musicBus.gain.value = 0;
      this.musicBus.connect(this.master);

      const n = Math.floor(this.ctx.sampleRate * 1.5);
      this.noiseBuf = this.ctx.createBuffer(1, n, this.ctx.sampleRate);
      const data = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < n; i++) data[i] = Math.random() * 2 - 1;
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  }

  preload(relPath) {
    if (this.buffers.has(relPath) || this.missing.has(relPath)) return;
    this.buffers.set(relPath, null);
    fetch('/audio/' + relPath)
      .then(r => (r.ok ? r.arrayBuffer() : null))
      .then(ab => {
        if (!ab) { this.buffers.delete(relPath); this.missing.add(relPath); return null; }
        const c = this.wake();
        return c ? c.decodeAudioData(ab) : null;
      })
      .then(buf => {
        if (buf) this.buffers.set(relPath, buf);
        else { this.buffers.delete(relPath); this.missing.add(relPath); }
      })
      .catch(() => { this.buffers.delete(relPath); this.missing.add(relPath); });
  }

  prepScene(sceneId, lang) {
    ['whoosh.mp3', 'skid.mp3', 'bonk.mp3', 'thud.mp3', 'cheer.mp3', 'ooh.mp3', 'laugh.mp3'].forEach(f => this.preload('sfx/' + f));
    if (sceneId === 'rice') {
      ['step_mud1.mp3', 'splash_mud.mp3', 'moo.mp3', 'duck_call1.mp3', 'duck_panic1.mp3'].forEach(f => this.preload('sfx/' + f));
      ['spin', 'got', 'prop', 'water', 'search0', 'miss0', 'final0'].forEach(k => this.preload(`voice/rice-${lang}/${k}.mp3`));
    } else if (sceneId === 'tet') {
      ['step_flip1.mp3', 'sparkle.mp3', 'goat_call1.mp3', 'goat_panic1.mp3'].forEach(f => this.preload('sfx/' + f));
      ['spin', 'got', 'prop', 'search0', 'miss0', 'final0'].forEach(k => this.preload(`voice/tet-${lang}/${k}.mp3`));
    } else if (sceneId === 'ufo') {
      ['ufo_hum.mp3', 'ufo_beam.mp3', 'moo.mp3'].forEach(f => this.preload('sfx/' + f));
      ['intro', 'got', 'gag', 'tsearch0', 'miss0', 'final0'].forEach(k => this.preload(`voice/ufo-${lang}/${k}.mp3`));
    } else if (sceneId === 'claw') {
      ['claw_whirr.mp3', 'claw_grab.mp3', 'arcade_win.mp3'].forEach(f => this.preload('sfx/' + f));
      ['intro', 'got', 'gag', 'tsearch0', 'miss0', 'final0'].forEach(k => this.preload(`voice/claw-${lang}/${k}.mp3`));
    }
  }

  tryPlayFile(relPath, vol = 0.85, isVoice = false) {
    const c = this.wake();
    if (!c || this.missing.has(relPath)) return false;
    if (this.buffers.has(relPath)) {
      const buf = this.buffers.get(relPath);
      if (!buf) return false;
      const src = c.createBufferSource();
      const g = c.createGain();
      src.buffer = buf;
      g.gain.value = vol;
      src.connect(g);
      g.connect(isVoice ? this.voiceBus : this.sfxBus);
      src.start();
      return true;
    }
    this.preload(relPath);
    return false;
  }

  hz(midi) { return 440 * Math.pow(2, (midi - 69) / 12); }

  tone({ type = 'sine', f0, f1 = f0, len = 0.2, peak = 0.15, delay = 0, filter = null, vib = null, bus = null, when = null }) {
    const c = this.wake();
    if (!c) return;
    const t0 = when ?? (c.currentTime + delay);
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(20, f0), t0);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + len);

    if (vib) {
      const lfo = c.createOscillator();
      const lg = c.createGain();
      lfo.frequency.value = vib[0];
      lg.gain.value = vib[1];
      lfo.connect(lg);
      lg.connect(osc.frequency);
      lfo.start(t0);
      lfo.stop(t0 + len + 0.04);
    }

    const atk = Math.min(0.014, len / 4);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(peak, t0 + atk);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + len);

    let node = osc;
    if (filter) {
      const flt = c.createBiquadFilter();
      flt.type = filter.type;
      flt.frequency.value = filter.f;
      if (filter.q) flt.Q.value = filter.q;
      osc.connect(flt);
      node = flt;
    }
    node.connect(g);
    g.connect(bus || this.sfxBus);
    osc.start(t0);
    osc.stop(t0 + len + 0.05);
  }

  noise({ len = 0.15, peak = 0.12, type = 'bandpass', f0 = 1200, f1 = 400, q = 1, delay = 0, bus = null, when = null }) {
    const c = this.wake();
    if (!c || !this.noiseBuf) return;
    const t0 = when ?? (c.currentTime + delay);
    const src = c.createBufferSource();
    src.buffer = this.noiseBuf;
    const flt = c.createBiquadFilter();
    flt.type = type;
    flt.Q.value = q;
    flt.frequency.setValueAtTime(f0, t0);
    flt.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t0 + len);

    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(peak, t0 + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + len);

    src.connect(flt);
    flt.connect(g);
    g.connect(bus || this.sfxBus);
    src.start(t0, Math.random() * 0.4);
    src.stop(t0 + len + 0.05);
  }

  setTension(v) { this.tension = Math.max(0, Math.min(1, v)); }

  startMusic() {
    const c = this.wake();
    if (!c || this.musicOn) return;
    this.musicOn = true;
    this.musicStep = 0;
    this.musicNext = c.currentTime + 0.06;
    this.musicBus.gain.setTargetAtTime(0.5, c.currentTime, 0.12);

    const BASS = [[45, 52, 45, 52], [41, 48, 41, 48], [48, 55, 48, 55], [40, 47, 44, 47]];
    const MEL = [
      [0, 76, 0, 72, 0, 69, 72, 0],
      [0, 77, 0, 72, 0, 69, 72, 0],
      [0, 79, 0, 76, 0, 72, 76, 0],
      [76, 0, 75, 0, 76, 80, 83, 0],
      [0, 81, 0, 76, 0, 72, 76, 0],
      [0, 77, 0, 81, 0, 77, 72, 0],
      [0, 79, 76, 72, 0, 76, 79, 84],
      [83, 0, 80, 0, 76, 0, 71, 0]
    ];

    this.musicTimer = setInterval(() => {
      if (!this.ctx || !this.musicOn) return;
      const spb = 60 / (108 + this.tension * 48) / 2;
      while (this.musicNext < this.ctx.currentTime + 0.16) {
        const st = this.musicStep;
        const bar = Math.floor(st / 8) % 8;
        const e = st % 8;
        const when = this.musicNext;

        if (e % 2 === 0) {
          const b = this.hz(BASS[bar % 4][e / 2]);
          this.tone({ type: 'triangle', f0: b, f1: b * 0.99, len: 0.22, peak: 0.18, filter: { type: 'lowpass', f: 850 }, bus: this.musicBus, when });
        }
        const m = MEL[bar][e];
        if (m) {
          const mf = this.hz(m);
          this.tone({ type: 'sine', f0: mf, f1: mf, len: 0.36, peak: e % 2 ? 0.07 : 0.1, bus: this.musicBus, when });
          this.tone({ type: 'sine', f0: mf * 4, f1: mf * 4, len: 0.06, peak: 0.02, bus: this.musicBus, when });
        }
        if (e === 2 || e === 6) {
          this.noise({ len: 0.035, peak: 0.05, type: 'bandpass', f0: 2400, f1: 1800, q: 3, bus: this.musicBus, when });
        }
        if (this.tension > 0.4 && e % 2) {
          this.noise({ len: 0.025, peak: 0.028, type: 'highpass', f0: 7500, f1: 6000, bus: this.musicBus, when });
        }
        this.musicStep++;
        this.musicNext += spb;
      }
    }, 40);
  }

  stopMusic() {
    this.musicOn = false;
    if (this.musicTimer) { clearInterval(this.musicTimer); this.musicTimer = null; }
    if (this.ctx && this.musicBus) this.musicBus.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.12);
  }

  setDrumroll(on) {
    if (on) {
      if (this.rollTimer) return;
      this.rollTimer = setInterval(() => {
        this.noise({ len: 0.045, peak: 0.09, type: 'bandpass', f0: 1400, f1: 900, q: 1.5 });
        this.tone({ type: 'triangle', f0: 170, f1: 120, len: 0.04, peak: 0.07 });
      }, 65);
    } else if (this.rollTimer) {
      clearInterval(this.rollTimer);
      this.rollTimer = null;
    }
  }

  stopAll() {
    this.stopMusic();
    this.setDrumroll(false);
    if ('speechSynthesis' in window) { try { window.speechSynthesis.cancel(); } catch {} }
  }

  playStep(soft = false) {
    if (this.tryPlayFile('sfx/step_mud1.mp3', soft ? 0.22 : 0.42)) return;
    this.noise({ len: 0.05, peak: soft ? 0.04 : 0.08, type: 'lowpass', f0: 460, f1: 180 });
  }
  playWhoosh() {
    if (this.tryPlayFile('sfx/whoosh.mp3', 0.55)) return;
    this.noise({ len: 0.28, peak: 0.16, type: 'bandpass', f0: 320, f1: 2400, q: 2 });
  }
  playSkid() {
    if (this.tryPlayFile('sfx/skid.mp3', 0.5)) return;
    this.noise({ len: 0.25, peak: 0.11, type: 'bandpass', f0: 2500, f1: 900, q: 3.5 });
  }
  playBoing() {
    this.tone({ f0: 180, f1: 640, len: 0.22, peak: 0.16 });
    this.tone({ f0: 360, f1: 920, len: 0.16, peak: 0.07, delay: 0.04 });
  }
  playZip() {
    this.tone({ f0: 480, f1: 1650, len: 0.26, peak: 0.12, vib: [14, 30] });
  }
  playThud() {
    if (this.tryPlayFile('sfx/thud.mp3', 0.75)) return;
    this.tone({ f0: 140, f1: 42, len: 0.28, peak: 0.34 });
    this.noise({ len: 0.18, peak: 0.14, type: 'lowpass', f0: 850, f1: 140 });
  }
  playBonk() {
    if (this.tryPlayFile('sfx/bonk.mp3', 0.75)) return;
    this.tone({ type: 'triangle', f0: 880, f1: 380, len: 0.2, peak: 0.16 });
    this.tone({ f0: 190, f1: 85, len: 0.26, peak: 0.28 });
  }
  playPop() {
    this.tone({ f0: 660, f1: 1180, len: 0.12, peak: 0.12 });
  }
  playSplash(mud = false) {
    if (this.tryPlayFile(mud ? 'sfx/splash_mud.mp3' : 'sfx/splash_water.mp3', 0.75)) return;
    this.noise({ len: 0.65, peak: 0.24, type: 'lowpass', f0: mud ? 2200 : 4800, f1: 240 });
    this.tone({ f0: mud ? 160 : 280, f1: 70, len: 0.25, peak: 0.18 });
  }
  playSparkle() {
    if (this.tryPlayFile('sfx/sparkle.mp3', 0.6)) return;
    [1174, 1568, 2093, 2637].forEach((f, i) => {
      this.tone({ type: 'sine', f0: f, f1: f * 1.05, len: 0.22, peak: 0.07, delay: i * 0.05 });
    });
  }
  playBuffalo() {
    if (this.tryPlayFile('sfx/moo.mp3', 0.7)) return;
    this.tone({ type: 'sawtooth', f0: 115, f1: 86, len: 0.9, peak: 0.14, filter: { type: 'lowpass', f: 380 }, vib: [5, 4] });
  }
  playUfoBeam() {
    if (this.tryPlayFile('sfx/ufo_beam.mp3', 0.65)) return;
    this.tone({ type: 'sine', f0: 260, f1: 720, len: 0.65, peak: 0.13, vib: [10, 42] });
    this.tone({ type: 'triangle', f0: 520, f1: 980, len: 0.6, peak: 0.06, delay: 0.06, vib: [14, 30] });
  }
  playClawWhirr() {
    if (this.tryPlayFile('sfx/claw_whirr.mp3', 0.5)) return;
    this.tone({ type: 'sawtooth', f0: 140, f1: 165, len: 0.35, peak: 0.07, filter: { type: 'bandpass', f: 520, q: 2 } });
  }
  playClawGrab() {
    if (this.tryPlayFile('sfx/claw_grab.mp3', 0.7)) return;
    this.tone({ type: 'square', f0: 420, f1: 190, len: 0.12, peak: 0.12, filter: { type: 'lowpass', f: 1400 } });
    this.playThud();
  }

  playAnimal(kind, panic = false) {
    const fileKey = kind === 'duck'
      ? (panic ? 'sfx/duck_panic1.mp3' : 'sfx/duck_call1.mp3')
      : kind === 'goat'
        ? (panic ? 'sfx/goat_panic1.mp3' : 'sfx/goat_call1.mp3')
        : kind === 'cow' ? 'sfx/moo.mp3' : null;
    if (fileKey && this.tryPlayFile(fileKey, 0.55)) return;

    const p = (0.9 + Math.random() * 0.24) * (panic ? 1.18 : 1);
    if (kind === 'duck') {
      this.tone({ type: 'sawtooth', f0: 520 * p, f1: 290 * p, len: 0.16, peak: 0.14, filter: { type: 'bandpass', f: 1150, q: 2.2 } });
      if (panic) this.tone({ type: 'sawtooth', f0: 580 * p, f1: 310 * p, len: 0.14, peak: 0.12, delay: 0.12, filter: { type: 'bandpass', f: 1250, q: 2.2 } });
    } else if (kind === 'goat') {
      this.tone({ type: 'sawtooth', f0: 350 * p, f1: 295 * p, len: 0.42, peak: 0.1, filter: { type: 'bandpass', f: 920, q: 1.6 }, vib: [13, 30] });
    } else if (kind === 'cow') {
      this.tone({ type: 'sawtooth', f0: 155 * p, f1: 120 * p, len: 0.55, peak: 0.12, filter: { type: 'lowpass', f: 450 }, vib: [5, 5] });
    } else {
      this.tone({ type: 'sine', f0: 760 * p, f1: 1380 * p, len: 0.11, peak: 0.1 });
      this.tone({ type: 'sine', f0: 1280 * p, f1: 860 * p, len: 0.12, peak: 0.08, delay: 0.09 });
    }
  }

  playVoice(sceneId, lang, key) {
    this.tryPlayFile(`voice/${sceneId}-${lang}/${key}.mp3`, 1.0, true);
  }

  playTada() {
    this.tryPlayFile('sfx/cheer.mp3', 0.5);
    const chords = [[72, 76, 79], [77, 81, 84], [79, 83, 86, 91]];
    chords.forEach((ch, idx) => {
      ch.forEach(midi => {
        const f = this.hz(midi);
        this.tone({ type: 'triangle', f0: f, f1: f, len: idx === 2 ? 0.95 : 0.22, peak: 0.08, delay: idx * 0.13 });
        this.tone({ type: 'sine', f0: f * 2, f1: f * 2, len: 0.16, peak: 0.025, delay: idx * 0.13 });
      });
    });
    for (let i = 0; i < 6; i++) {
      this.noise({ len: 0.25, peak: 0.05, type: 'bandpass', f0: 2600 + i * 250, f1: 1400, delay: 0.22 + i * 0.08 });
    }
  }

  playSkillCutin() {
    // Anime/movie dramatic gong + rising synth slash
    this.tone({ type: 'sawtooth', f0: 110, f1: 55, len: 0.48, peak: 0.24, filter: { type: 'lowpass', f: 650 } });
    this.noise({ len: 0.22, peak: 0.22, type: 'bandpass', f0: 3800, f1: 600, q: 1.8 });
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      this.tone({ type: 'triangle', f0: f, f1: f * 1.03, len: 0.42, peak: 0.085, delay: 0.05 + i * 0.04 });
    });
  }

  playSwapZap() {
    this.tone({ type: 'sawtooth', f0: 240, f1: 1480, len: 0.34, peak: 0.16, filter: { type: 'bandpass', f: 1400, q: 2 }, vib: [24, 65] });
    this.tone({ type: 'sine', f0: 1320, f1: 320, len: 0.28, peak: 0.14, delay: 0.18 });
    this.noise({ len: 0.18, peak: 0.16, type: 'highpass', f0: 3000, f1: 1200, delay: 0.15 });
  }

  playTeleport() {
    this.tone({ type: 'sine', f0: 420, f1: 2200, len: 0.24, peak: 0.16, vib: [32, 80] });
    this.tone({ type: 'sine', f0: 1900, f1: 520, len: 0.22, peak: 0.15, delay: 0.24 });
    this.noise({ len: 0.16, peak: 0.12, type: 'bandpass', f0: 2800, f1: 900, delay: 0.08 });
  }

  playShrink(down = true) {
    this.tone({ type: 'sine', f0: down ? 1150 : 280, f1: down ? 260 : 1200, len: 0.32, peak: 0.15, vib: [18, 40] });
  }

  playPoof() {
    this.noise({ len: 0.34, peak: 0.26, type: 'lowpass', f0: 2200, f1: 260 });
    this.tone({ type: 'triangle', f0: 260, f1: 75, len: 0.18, peak: 0.25 });
  }

  playGust() {
    this.noise({ len: 0.75, peak: 0.25, type: 'bandpass', f0: 450, f1: 2400, q: 1.4 });
    this.tone({ type: 'sine', f0: 180, f1: 680, len: 0.55, peak: 0.12, vib: [12, 35] });
  }

  preloadTTS(text, lang = 'vi') {
    if (!text) return;
    const key = `tts:${lang}:${text}`;
    if (this.buffers.has(key) || this.missing.has(key)) return;
    this.buffers.set(key, null);
    fetch(`/api/tts?lang=${encodeURIComponent(lang)}&text=${encodeURIComponent(text)}`)
      .then(r => (r.ok ? r.arrayBuffer() : null))
      .then(ab => {
        if (!ab) { this.buffers.delete(key); this.missing.add(key); return null; }
        const c = this.wake();
        return c ? c.decodeAudioData(ab) : null;
      })
      .then(buf => {
        if (buf) this.buffers.set(key, buf);
        else { this.buffers.delete(key); this.missing.add(key); }
      })
      .catch(() => { this.buffers.delete(key); this.missing.add(key); });
  }

  speakSkill(text, lang = 'vi') {
    if (!this.enabled || !text) return;
    const key = `tts:${lang}:${text}`;
    const c = this.wake();

    // 1. Ưu tiên phát file giọng đọc chuẩn đã tải sẵn từ /api/tts
    if (c && this.buffers.has(key)) {
      const buf = this.buffers.get(key);
      if (buf) {
        const src = c.createBufferSource();
        const g = c.createGain();
        src.buffer = buf;
        g.gain.value = 1.25;
        src.connect(g);
        g.connect(this.voiceBus);
        src.start();
        return;
      }
    }

    // 2. Nếu chưa kịp preload thì tải trực tiếp ngay qua /api/tts (và lưu cache cho lần sau)
    if (!this.missing.has(key)) {
      fetch(`/api/tts?lang=${encodeURIComponent(lang)}&text=${encodeURIComponent(text)}`)
        .then(r => (r.ok ? r.arrayBuffer() : null))
        .then(ab => {
          if (!ab) throw new Error('no-tts');
          const ctx = this.wake();
          return ctx ? ctx.decodeAudioData(ab) : null;
        })
        .then(buf => {
          if (!buf) throw new Error('decode-fail');
          this.buffers.set(key, buf);
          const ctx = this.wake();
          if (!ctx) return;
          const src = ctx.createBufferSource();
          const g = ctx.createGain();
          src.buffer = buf;
          g.gain.value = 1.25;
          src.connect(g);
          g.connect(this.voiceBus);
          src.start();
        })
        .catch(() => {
          this.missing.add(key);
          this._fallbackSpeech(text, lang);
        });
      return;
    }

    // 3. Dự phòng khi hoàn toàn offline từ đầu
    this._fallbackSpeech(text, lang);
  }

  _fallbackSpeech(text, lang = 'vi') {
    if (!this.enabled || !('speechSynthesis' in window) || !text) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = lang === 'en' ? 'en-US' : 'vi-VN';
      u.rate = lang === 'en' ? 1.05 : 1.0;
      u.pitch = 1.0;
      u.volume = 1.0;
      const voices = window.speechSynthesis.getVoices();
      const prefix = lang === 'en' ? 'en' : 'vi';
      const preferred =
        voices.find(v => v.lang && v.lang.toLowerCase().startsWith(prefix) && /google|an|hoaimy|namminh/i.test(v.name)) ||
        voices.find(v => v.lang && v.lang.toLowerCase().startsWith(prefix));
      if (preferred) u.voice = preferred;
      window.speechSynthesis.speak(u);
    } catch {}
  }


  playFakeOut() {
    this.tone({ type: 'triangle', f0: 520, f1: 240, len: 0.16, peak: 0.16 });
    this.tone({ type: 'sine', f0: 310, f1: 740, len: 0.18, peak: 0.14, delay: 0.16 });
  }

  playRescueCharge() {
    [440, 554.37, 659.25, 880].forEach((f, i) => {
      this.tone({ type: 'sawtooth', f0: f, f1: f * 1.02, len: 0.14, peak: 0.09, delay: i * 0.06, filter: { type: 'lowpass', f: 1800 } });
    });
  }

}

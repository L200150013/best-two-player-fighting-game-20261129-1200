// Ember Clash — semua suara disintesis dengan WebAudio.
// Tidak ada file audio: tiap efek adalah osilator + noise yang dibentuk.

export function createAudio() {
  const api = {
    ctx: null,
    muted: false,

    setMuted(m) {
      this.muted = !!m;
    },

    ensure() {
      if (!this.ctx) {
        try {
          const AC = window.AudioContext || window.webkitAudioContext;
          this.ctx = new AC();
        } catch (e) {
          this.ctx = null;
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    },

    tone(f0, f1, dur, type, vol) {
      if (!this.ctx || this.muted) return;
      try {
        const t0 = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(Math.max(20, f0), t0);
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + dur);
        gain.gain.setValueAtTime(vol, t0);
        gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t0);
        osc.stop(t0 + dur + 0.02);
      } catch (e) { /* suara gagal diam-diam, game tetap jalan */ }
    },

    noise(dur, vol, cutoff) {
      if (!this.ctx || this.muted) return;
      try {
        const t0 = this.ctx.currentTime;
        const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
        const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = cutoff;
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(vol, t0);
        gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
        src.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);
        src.start(t0);
      } catch (e) { /* abaikan */ }
    },

    play(name) {
      if (!this.ctx || this.muted) return;
      if (name === 'punch') {
        this.tone(170, 70, 0.09, 'square', 0.22);
        this.noise(0.06, 0.25, 2400);
      } else if (name === 'kick') {
        this.tone(115, 42, 0.14, 'sine', 0.32);
        this.noise(0.09, 0.28, 1600);
      } else if (name === 'block') {
        this.tone(920, 640, 0.05, 'triangle', 0.18);
        this.noise(0.04, 0.12, 5200);
      } else if (name === 'special') {
        this.tone(200, 1250, 0.34, 'sawtooth', 0.2);
        this.noise(0.3, 0.3, 3200);
      } else if (name === 'ko') {
        this.tone(95, 28, 0.55, 'sine', 0.4);
        this.noise(0.4, 0.3, 900);
      } else if (name === 'bell') {
        this.tone(880, 880, 0.4, 'sine', 0.22);
        setTimeout(() => this.tone(1318, 1318, 0.45, 'sine', 0.2), 160);
      } else if (name === 'jump') {
        this.tone(300, 620, 0.12, 'sine', 0.1);
      } else if (name === 'click') {
        this.tone(620, 620, 0.04, 'square', 0.08);
      }
    },
  };
  return api;
}

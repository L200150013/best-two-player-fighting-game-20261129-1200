// Ember Clash — otak pertandingan: fase, ronde, timer, hitstop, dan partikel.
// Murni logika dengan audio lewat injeksi; tidak menyentuh dokumen, jadi
// bisa diimpor Node untuk tes headless.

import {
  MAX_HP, ROUND_SECONDS, ROUNDS_TO_WIN, FRAMES_PER_SECOND, emptyInput,
} from './config.js';
import { Fighter } from './fighter.js';
import { tryStrike, timeoutWinner } from './combat.js';
import { createAi } from './ai.js';

export class Game {
  constructor(opts = {}) {
    this.mode = opts.mode || 'cpu';
    this.headless = !!opts.headless;
    this.audio = opts.audio || null;
    this.p1 = new Fighter('kira', 380);
    this.p2 = new Fighter('bram', 900);
    this.p1.facing = 1;
    this.p2.facing = -1;
    this.phase = 'title';
    this.phaseT = 0;
    this.round = 1;
    this.timer = ROUND_SECONDS * FRAMES_PER_SECOND;
    this.hitstop = 0;
    this.shake = 0;
    this.particles = [];
    this.banner = null;
    this.winner = null;
    this.matchWinner = null;
    this.roundHow = null;
    this.ai = createAi();
    this.input1 = emptyInput();
    this.input2 = emptyInput();
    this.prev1 = emptyInput();
    this.prev2 = emptyInput();
    this.events = [];
    this.hudHp1 = MAX_HP;
    this.hudHp2 = MAX_HP;
    this.showTitle = false;
    this.paused = false;
    this.frame = 0;
    this.shotSteps = 0;
  }

  sound(name) {
    if (this.audio) this.audio.play(name);
  }

  setBanner(text, sub, dur) {
    this.banner = { text, sub: sub || '', t: 0, dur: dur || 70 };
  }

  startMatch(mode) {
    this.mode = mode || this.mode;
    this.p1.roundsWon = 0;
    this.p2.roundsWon = 0;
    this.matchWinner = null;
    this.winner = null;
    this.round = 1;
    this.startRound();
  }

  startRound() {
    this.p1.resetRound(380, 1);
    this.p2.resetRound(900, -1);
    this.timer = ROUND_SECONDS * FRAMES_PER_SECOND;
    this.hitstop = 0;
    this.shake = 0;
    this.particles.length = 0;
    this.phase = 'intro';
    this.phaseT = 0;
    this.setBanner(`RONDE ${this.round}`, `${this.p1.name} vs ${this.p2.name}`, 55);
  }

  spawnBurst(x, y, color, n, kind) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 2 + Math.random() * 4;
      this.particles.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 1,
        life: 14 + Math.floor(Math.random() * 10),
        max: 24,
        size: 3 + Math.random() * 3,
        color,
        kind: kind || 'spark',
        seed: Math.random() * Math.PI * 2,
      });
    }
  }

  endRound(winner, how) {
    this.winner = winner;
    this.roundHow = how;
    if (winner) winner.roundsWon++;
    if (winner && winner.roundsWon >= ROUNDS_TO_WIN) {
      this.matchWinner = winner;
    }
    this.phase = 'roundEnd';
    this.phaseT = 0;
    if (how === 'ko') {
      this.setBanner('K.O.', winner ? `${winner.name} memenangkan ronde` : '', 150);
      this.sound('ko');
    } else if (how === 'time') {
      this.setBanner('WAKTU HABIS', winner ? `${winner.name} memenangkan ronde` : 'Ronde seri — diulang', 150);
      this.sound('bell');
    } else {
      this.setBanner('SERI', 'Ronde diulang', 150);
    }
  }

  // Tepi naik: tombol serang dan lompat hanya memicu sekali per tekanan.
  taps(cur, prev) {
    const tap = emptyInput();
    for (const k of ['jump', 'punch', 'kick', 'special']) {
      tap[k] = cur[k] && !prev[k];
    }
    return tap;
  }

  resolveStrikes() {
    for (const pair of [[this.p1, this.p2], [this.p2, this.p1]]) {
      const att = pair[0];
      const def = pair[1];
      const ev = tryStrike(att, def);
      if (!ev) continue;
      this.events.push(ev);
      this.hitstop = Math.max(this.hitstop, ev.hitstop);
      this.shake = Math.max(this.shake, ev.shake);
      this.spawnBurst(ev.x, ev.y, att.def.aura, ev.move === 'special' ? 18 : 10, 'spark');
      if (ev.move === 'special') this.spawnBurst(ev.x, ev.y, '#ffffff', 1, 'ring');
      this.sound(ev.blocked ? 'block' : ev.move);
      if (def.hp <= 0 && def.state === 'ko') {
        this.endRound(att, 'ko');
        return;
      }
    }
  }

  // Badan tidak boleh saling tembus: dorong keduanya ke sisi berlawanan.
  separateBodies() {
    const a = this.p1;
    const b = this.p2;
    if (a.state === 'ko' || b.state === 'ko') return;
    const minD = ((a.def.width + b.def.width) / 2) * 0.8;
    const d = b.x - a.x;
    if (Math.abs(d) < minD) {
      const push = (minD - Math.abs(d)) / 2;
      const dir = d >= 0 ? 1 : -1;
      a.x -= dir * push;
      b.x += dir * push;
      a.clampX();
      b.clampX();
    }
  }

  // Satu frame (1/60 detik). in1/in2 boleh kosong: pakai input live.
  step(in1, in2) {
    if (this.paused) return;
    this.frame++;
    this.phaseT++;
    if (this.banner) {
      this.banner.t++;
      if (this.banner.t >= this.banner.dur) this.banner = null;
    }
    this.hudHp1 += (this.p1.hp - this.hudHp1) * 0.08;
    this.hudHp2 += (this.p2.hp - this.hudHp2) * 0.08;
    if (this.hitstop > 0) {
      this.hitstop--;
      this.updateParticles(true);
      return;
    }
    if (this.shake > 0) this.shake = Math.max(0, this.shake - 0.6);

    if (this.phase === 'intro') {
      if (this.phaseT === 55) {
        this.setBanner('FIGHT!', '', 40);
        this.sound('bell');
      }
      if (this.phaseT >= 80) {
        this.phase = 'fight';
        this.phaseT = 0;
        this.banner = null;
      }
      this.updateParticles(false);
      return;
    }

    if (this.phase === 'fight') {
      this.timer--;
      const cur1 = in1 || this.input1;
      const cur2 = in2 || this.input2;
      const tap1 = this.taps(cur1, this.prev1);
      const aiIn = this.mode === 'cpu' ? this.ai.decide(this.p2, this.p1) : cur2;
      const tap2 = this.taps(aiIn, this.prev2);
      this.p1.update(cur1, tap1, this.p2);
      this.p2.update(aiIn, tap2, this.p1);
      this.prev1 = { ...cur1 };
      this.prev2 = { ...aiIn };
      if (tap1.jump && !this.p1.onGround && this.p1.vy < -14) this.sound('jump');
      if (tap2.jump && !this.p2.onGround && this.p2.vy < -14) this.sound('jump');
      this.separateBodies();
      this.resolveStrikes();
      if (this.phase === 'fight' && this.timer <= 0) {
        const w = timeoutWinner(this.p1, this.p2);
        if (w) this.endRound(w, 'time');
        else this.endRound(null, 'draw');
      }
      this.updateParticles(false);
      return;
    }

    if (this.phase === 'roundEnd') {
      this.updateParticles(false);
      if (this.phaseT > 150) {
        if (this.matchWinner) {
          this.phase = 'matchEnd';
          this.phaseT = 0;
          this.setBanner(`${this.matchWinner.name} MENANG`, 'Tekan R untuk tanding ulang', 600);
          this.sound('bell');
        } else if (this.roundHow === 'draw') {
          this.startRound();
        } else {
          this.round++;
          this.startRound();
        }
      }
      return;
    }
    this.updateParticles(false);
  }

  updateParticles(frozen) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life--;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      if (!frozen) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.12;
      }
    }
  }
}

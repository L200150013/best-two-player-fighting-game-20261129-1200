// Ember Clash — satu petarung: posisi, nyawa, meter, dan mesin state.
// Modul ini murni logika: tidak menyentuh dokumen atau kanvas, jadi bisa
// diimpor langsung oleh Node untuk tes headless.

import {
  GROUND_Y, ARENA_LEFT, ARENA_RIGHT, GRAVITY, JUMP_VY, AIR_CONTROL,
  MAX_HP, MAX_METER, FIGHTER_DEFS,
} from './config.js';
import { moveStats, phaseOf, moveTotal } from './moves.js';

export class Fighter {
  constructor(defKey, x) {
    this.def = FIGHTER_DEFS[defKey];
    this.key = defKey;
    this.name = this.def.name;
    this.x = x;
    this.y = GROUND_Y;
    this.vx = 0;
    this.vy = 0;
    this.facing = 1;
    this.hp = MAX_HP;
    this.meter = 0;
    this.state = 'idle';
    this.stateT = 0;
    this.attack = null;
    this.attackT = 0;
    this.hasHit = false;
    this.stunFrames = 0;
    this.blockedHit = false;
    this.blocking = false;
    this.onGround = true;
    this.roundsWon = 0;
  }

  canAct() {
    return (this.state === 'idle' || this.state === 'walk' || this.state === 'block')
      && this.onGround;
  }

  startAttack(name) {
    if (!this.canAct()) return false;
    if (name === 'special' && this.meter < MAX_METER) return false;
    if (name === 'special') this.meter = 0;
    this.state = 'attack';
    this.stateT = 0;
    this.attack = name;
    this.attackT = 0;
    this.hasHit = false;
    this.vx = 0;
    return true;
  }

  // Kotak serangan saat jurus berada di fase active, selain itu null.
  attackBox() {
    if (this.state !== 'attack' || !this.attack) return null;
    const stats = moveStats(this.attack, this.def);
    if (phaseOf(stats, this.attackT) !== 'active') return null;
    const front = this.x + this.facing * stats.reach;
    return {
      x0: Math.min(this.x, front),
      x1: Math.max(this.x, front),
      y0: this.y - this.def.height * 0.8,
      y1: this.y - this.def.height * 0.15,
    };
  }

  // Kotak badan untuk menerima serangan.
  bodyBox() {
    return {
      x0: this.x - this.def.width / 2,
      x1: this.x + this.def.width / 2,
      y0: this.y - this.def.height,
      y1: this.y,
    };
  }

  clampX() {
    if (this.x < ARENA_LEFT) this.x = ARENA_LEFT;
    if (this.x > ARENA_RIGHT) this.x = ARENA_RIGHT;
  }

  addMeter(n) {
    this.meter = Math.max(0, Math.min(MAX_METER, this.meter + n));
  }

  // Satu frame logika. input = tombol yang sedang ditahan,
  // tap = tombol yang baru ditekan frame ini, foe = lawan.
  update(input, tap, foe) {
    this.stateT++;
    if (this.state === 'ko' || this.state === 'win') return;

    if (this.state === 'hit') {
      this.x += this.vx;
      this.vx *= 0.85;
      this.clampX();
      if (this.stateT >= this.stunFrames) {
        this.state = 'idle';
        this.stateT = 0;
        this.vx = 0;
        this.blockedHit = false;
      }
      return;
    }

    if (this.state === 'attack') {
      this.attackT++;
      const stats = moveStats(this.attack, this.def);
      if (phaseOf(stats, this.attackT) === 'active') {
        const lunge = this.attack === 'special' ? 2.5 : this.attack === 'kick' ? 1.6 : 1.0;
        this.x += this.facing * lunge;
      }
      if (this.attackT >= moveTotal(stats)) {
        this.state = 'idle';
        this.stateT = 0;
        this.attack = null;
      }
      this.clampX();
      return;
    }

    if (this.onGround) {
      this.facing = foe.x >= this.x ? 1 : -1;
      if (input.block) {
        this.state = 'block';
        this.blocking = true;
        this.vx = 0;
      } else {
        this.blocking = false;
        const dir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
        if (dir !== 0) {
          this.state = 'walk';
          this.vx = dir * this.def.speed;
        } else {
          this.state = 'idle';
          this.vx = 0;
        }
        if (tap.jump) {
          this.vy = JUMP_VY;
          this.onGround = false;
          this.state = 'jump';
        } else if (tap.punch) {
          this.startAttack('punch');
        } else if (tap.kick) {
          this.startAttack('kick');
        } else if (tap.special) {
          this.startAttack('special');
        }
      }
    } else {
      const dir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
      this.x += dir * this.def.speed * AIR_CONTROL;
    }

    this.x += this.vx;
    this.y += this.vy;
    if (!this.onGround) {
      this.vy += GRAVITY;
      if (this.y >= GROUND_Y) {
        this.y = GROUND_Y;
        this.vy = 0;
        this.onGround = true;
        if (this.state === 'jump') {
          this.state = 'idle';
          this.stateT = 0;
        }
      }
    }
    this.clampX();
  }

  // Dipanggil combat saat sebuah serangan mengena.
  takeHit(stats, att, blocked) {
    this.blockedHit = blocked;
    this.stunFrames = blocked ? 6 : stats.stun;
    this.state = 'hit';
    this.stateT = 0;
    this.attack = null;
    this.vx = att.facing * stats.push * (blocked ? 0.4 : 1);
    if (this.hp <= 0) {
      this.hp = 0;
      this.state = 'ko';
      this.stateT = 0;
    }
  }

  resetRound(x, facing) {
    this.x = x;
    this.y = GROUND_Y;
    this.vx = 0;
    this.vy = 0;
    this.hp = MAX_HP;
    this.meter = 0;
    this.state = 'idle';
    this.stateT = 0;
    this.attack = null;
    this.attackT = 0;
    this.hasHit = false;
    this.blockedHit = false;
    this.blocking = false;
    this.onGround = true;
    this.facing = facing;
  }
}

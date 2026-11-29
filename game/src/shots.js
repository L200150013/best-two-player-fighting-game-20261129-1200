// Ember Clash — staging empat adegan screenshot.
// Tiap adegan menata posisi, nyawa, meter, dan pose kedua petarung, lalu
// main.js membekukan frame itu untuk difoto. Bukan komposit: semua yang
// terlihat dirender langsung oleh kode game.

import { GROUND_Y } from './config.js';

export const SHOT_NAMES = ['cover', 'special', 'block', 'ko'];

export function applyShot(game, name) {
  const p1 = game.p1;
  const p2 = game.p2;
  game.phase = 'fight';
  game.phaseT = 0;
  game.timer = 34 * 60;
  game.banner = null;
  game.showTitle = false;
  game.particles.length = 0;
  game.hitstop = 0;
  game.shake = 0;
  p1.resetRound(430, 1);
  p2.resetRound(850, -1);

  if (name === 'cover') {
    game.phase = 'intro';
    game.phaseT = 55;
    game.showTitle = true;
    game.banner = { text: 'FIGHT!', sub: '', t: 18, dur: 70 };
    p1.meter = 42;
    p2.meter = 55;
    p1.x = 470;
    p2.x = 810;
    game.shotSteps = 0;
    return;
  }

  if (name === 'special') {
    p1.x = 560;
    p2.x = 760;
    p1.meter = 24;
    p2.meter = 63;
    p2.hp = 62;
    p1.state = 'attack';
    p1.attack = 'special';
    p1.attackT = 14;
    p1.hasHit = false;
    p2.state = 'hit';
    p2.stunFrames = 22;
    p2.stateT = 2;
    game.spawnBurst(690, 470, '#ff9d00', 16, 'spark');
    game.spawnBurst(690, 470, '#ff7a1a', 1, 'ring');
    game.shake = 7;
    game.shotSteps = 1;
    return;
  }

  if (name === 'block') {
    p1.x = 600;
    p2.x = 790;
    p1.meter = 64;
    p2.meter = 71;
    p2.hp = 99;
    p1.state = 'attack';
    p1.attack = 'kick';
    p1.attackT = 10;
    p1.hasHit = false;
    p2.state = 'block';
    game.spawnBurst(725, 500, '#bfe6ff', 10, 'spark');
    game.spawnBurst(725, 500, '#ffffff', 1, 'ring');
    game.shake = 4;
    game.shotSteps = 1;
    return;
  }

  // ko: Bram tumbang, Kira menang, banner K.O. masih besar.
  game.phase = 'roundEnd';
  game.phaseT = 40;
  p1.x = 520;
  p2.x = 820;
  p1.meter = 80;
  p2.hp = 100;
  p1.state = 'win';
  p1.roundsWon = 1;
  p2.hp = 0;
  p2.state = 'ko';
  game.banner = { text: 'K.O.', sub: 'Kira memenangkan ronde', t: 30, dur: 150 };
  game.shotSteps = 0;
}

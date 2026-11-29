// Ember Clash — penyelesaian serangan: kena atau tidak, blok atau tidak,
// berapa damage, berapa meter, dan di mana percikannya muncul.

import { moveStats, phaseOf } from './moves.js';
import { MAX_METER } from './config.js';

export function boxesOverlap(a, b) {
  return a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;
}

// Coba satu serangan penyerang ke bertahan. Mengembalikan null bila tidak
// mengena, atau sebuah event bila mengena (dipakai game untuk hitstop,
// shake, percikan, dan suara).
export function tryStrike(att, def) {
  if (att.state !== 'attack' || att.hasHit || !att.attack) return null;
  const stats = moveStats(att.attack, att.def);
  if (phaseOf(stats, att.attackT) !== 'active') return null;
  const box = att.attackBox();
  const body = def.bodyBox();
  if (!box || !boxesOverlap(box, body)) return null;
  const toward = Math.sign(def.x - att.x);
  if (toward !== 0 && toward !== att.facing) return null;
  const blocked = def.state === 'block' && def.onGround && def.facing === -att.facing;
  const damage = blocked ? 1 : stats.damage;
  def.hp = Math.max(0, Math.round((def.hp - damage) * 10) / 10);
  att.addMeter(blocked ? 3 : stats.meter);
  def.addMeter(blocked ? 4 : 5);
  att.hasHit = true;
  def.takeHit(stats, att, blocked);
  const cx = (Math.max(box.x0, body.x0) + Math.min(box.x1, body.x1)) / 2;
  const cy = Math.min(box.y1, body.y1) - (body.y1 - body.y0) * 0.45;
  return {
    damage, blocked,
    hitstop: stats.hitstop, shake: stats.shake,
    x: cx, y: cy, move: att.attack, attacker: att.key,
  };
}

// Pemenang saat timer habis: nyawa lebih banyak. Seri berarti null (ronde diulang).
export function timeoutWinner(a, b) {
  if (a.hp === b.hp) return null;
  return a.hp > b.hp ? a : b;
}

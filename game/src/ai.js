// Ember Clash — pengendali CPU untuk mode lawan komputer.
// Ia berpikir dalam rencana singkat: mendekat, menyerang, menahan, atau
// lompat masuk — lalu mengeksekusi rencana itu beberapa frame.

import { emptyInput } from './config.js';
import { moveStats } from './moves.js';

export function createAi() {
  let plan = null;
  let planT = 0;
  let cool = 0;

  function pickPlan(me, foe, d) {
    const toward = foe.x > me.x ? 'right' : 'left';
    const away = toward === 'right' ? 'left' : 'right';
    const roll = Math.random();
    if (foe.state === 'attack' && d < 175 && roll < 0.5) {
      return { kind: 'block', t: 12 };
    }
    if (d > 130) {
      if (roll < 0.1) return { kind: 'jumpin', t: 26, dir: toward };
      return { kind: 'walk', t: 14, dir: toward };
    }
    if (d < 70 && roll < 0.08) {
      return { kind: 'walk', t: 10, dir: away };
    }
    const punchReach = moveStats('punch', me.def).reach;
    if (d <= punchReach + 6) {
      if (me.meter >= 100 && roll < 0.2) return { kind: 'special', t: 1 };
      if (roll < 0.55) return { kind: 'punch', t: 1 };
      if (roll < 0.85) return { kind: 'kick', t: 1 };
      return { kind: 'walk', t: 8, dir: toward };
    }
    return { kind: 'walk', t: 10, dir: toward };
  }

  function decide(me, foe) {
    const input = emptyInput();
    if (me.state === 'hit' || me.state === 'ko' || me.state === 'attack' || me.state === 'win') {
      return input;
    }
    const d = Math.abs(foe.x - me.x);
    if (cool > 0) cool--;
    if (!plan || planT <= 0) {
      if (cool > 0) return input;
      plan = pickPlan(me, foe, d);
      planT = plan.t;
      cool = 4;
    }
    planT--;
    if (plan.kind === 'walk') {
      input[plan.dir] = true;
    } else if (plan.kind === 'jumpin') {
      input[plan.dir] = true;
      if (planT === plan.t) input.jump = true;
    } else if (plan.kind === 'block') {
      input.block = true;
    } else if (plan.kind === 'punch') {
      input.punch = true;
    } else if (plan.kind === 'kick') {
      input.kick = true;
    } else if (plan.kind === 'special') {
      input.special = true;
    }
    return input;
  }

  return { decide };
}

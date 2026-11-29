// Ember Clash — tabel jurus.
// Tiap jurus punya startup (ancang), active (kena), dan recovery (pulih) sendiri.
// reach diukur dari titik tengah petarung ke ujung serangan, sebelum pengali petarung.

export const MOVES = {
  punch: {
    startup: 4, active: 3, recovery: 9,
    reach: 84, damage: 6, hitstop: 4, shake: 3,
    stun: 11, push: 3, meter: 7,
  },
  kick: {
    startup: 9, active: 4, recovery: 15,
    reach: 124, damage: 10, hitstop: 6, shake: 5,
    stun: 15, push: 6, meter: 9,
  },
  special: {
    startup: 14, active: 5, recovery: 24,
    reach: 168, damage: 22, hitstop: 10, shake: 9,
    stun: 22, push: 13, meter: 0, cost: 100,
  },
};

// Statistik jurus setelah dikali ciri petarung: Bram memukul lebih jauh dan
// lebih sakit, Kira memukul lebih pendek dan sedikit lebih lemah.
export function moveStats(name, def) {
  const base = MOVES[name];
  const out = { ...base, name };
  out.reach = Math.round(base.reach * def.reachMul);
  out.damage = Math.round(base.damage * def.damageMul * 10) / 10;
  return out;
}

// Fase jurus dari umur serangan dalam frame.
export function phaseOf(stats, t) {
  if (t < stats.startup) return 'startup';
  if (t < stats.startup + stats.active) return 'active';
  return 'recovery';
}

export function moveTotal(stats) {
  return stats.startup + stats.active + stats.recovery;
}

// Nama jurus spesial mengikuti elemen petarung.
export function specialLabel(def) {
  return def.specialName;
}

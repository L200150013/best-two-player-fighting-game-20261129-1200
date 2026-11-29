// Ember Clash — angka tuning yang dipakai semua modul.
// Semua jarak dalam piksel, semua waktu dalam frame (60 frame = 1 detik).

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const GROUND_Y = 618;
export const ARENA_LEFT = 56;
export const ARENA_RIGHT = 1224;
export const GRAVITY = 0.9;
export const JUMP_VY = -15.5;
export const AIR_CONTROL = 0.7;
export const MAX_HP = 100;
export const MAX_METER = 100;
export const ROUND_SECONDS = 60;
export const ROUNDS_TO_WIN = 2;
export const FRAMES_PER_SECOND = 60;

// Kira: petarung api. Ramping, lincah, jangkauan pendek, damage sedikit di bawah.
export const FIGHTER_DEFS = {
  kira: {
    key: 'kira',
    name: 'Kira',
    element: 'api',
    color: '#ff7a1a',
    dark: '#c24e00',
    light: '#ffb347',
    aura: '#ff9d00',
    skin: '#f2c79b',
    cloth: '#e8491d',
    width: 54,
    height: 152,
    speed: 4.6,
    damageMul: 0.9,
    reachMul: 1.0,
    specialName: 'Ember Burst',
  },
  // Bram: petarung es. Besar, lambat, jangkauan panjang, damage di atas.
  bram: {
    key: 'bram',
    name: 'Bram',
    element: 'es',
    color: '#37b6ff',
    dark: '#0b5fa8',
    light: '#9fdcff',
    aura: '#6fd2ff',
    skin: '#d9c1a3',
    cloth: '#274b8f',
    width: 80,
    height: 186,
    speed: 3.2,
    damageMul: 1.2,
    reachMul: 1.18,
    specialName: 'Frost Nova',
  },
};

// Satu objek input kosong: dipakai game, AI, dan tes headless.
export function emptyInput() {
  return {
    left: false, right: false, jump: false, block: false,
    punch: false, kick: false, special: false,
  };
}

// Ember Clash — bootstrap browser: kanvas, keyboard, loop, dan mode foto.
// Semua logika ada di game.js; file ini hanya menyambungkan input, suara,
// dan gambar ke halaman.

import { Game } from './game.js';
import { renderGame } from './render.js';
import { createAudio } from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const game = new Game({ mode: 'cpu', audio: createAudio() });

const KEYMAP = {
  p1: { left: 'KeyA', right: 'KeyD', jump: 'KeyW', block: 'KeyS', punch: 'KeyF', kick: 'KeyG', special: 'KeyH' },
  p2: { left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', block: 'ArrowDown', punch: 'Comma', kick: 'Period', special: 'Slash' },
};

const held = new Set();

function syncInputs() {
  for (const pair of [['p1', KEYMAP.p1], ['p2', KEYMAP.p2]]) {
    const target = pair[0] === 'p1' ? game.input1 : game.input2;
    for (const entry of Object.entries(pair[1])) {
      target[entry[0]] = held.has(entry[1]);
    }
  }
}

window.addEventListener('keydown', (e) => {
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Slash', 'Space'].includes(e.code)) {
    e.preventDefault();
  }
  game.audio.ensure();
  if (e.repeat) return;
  held.add(e.code);
  syncInputs();
  if (game.phase === 'title') {
    if (e.code === 'Digit1' || e.code === 'Enter') {
      game.startMatch('cpu');
      game.sound('click');
    }
    if (e.code === 'Digit2') {
      game.startMatch('2p');
      game.sound('click');
    }
  } else if (game.phase === 'matchEnd') {
    if (e.code === 'KeyR') game.startMatch(game.mode);
  }
  if (e.code === 'KeyM') game.audio.setMuted(!game.audio.muted);
  if (e.code === 'KeyP' && game.phase === 'fight') game.paused = !game.paused;
});

window.addEventListener('keyup', (e) => {
  held.delete(e.code);
  syncInputs();
});

canvas.addEventListener('mousedown', () => {
  game.audio.ensure();
  if (game.phase === 'title') game.startMatch('cpu');
});

// Mode foto: ?shot=cover|special|block|ko menata satu adegan, memajukan
// beberapa frame, lalu menggambar sekali dan berhenti — siap difoto.
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  game.startMatch('2p');
  applyShot(game, shot);
  for (let i = 0; i < game.shotSteps; i++) game.step();
  renderGame(ctx, game, 4.2);
} else {
  let last = 0;
  let acc = 0;
  function frame(ts) {
    requestAnimationFrame(frame);
    if (!last) last = ts;
    const dt = Math.min(100, ts - last);
    last = ts;
    acc += dt;
    let n = 0;
    while (acc >= 1000 / 60 && n < 3) {
      game.step();
      acc -= 1000 / 60;
      n++;
    }
    renderGame(ctx, game, ts / 1000);
  }
  requestAnimationFrame(frame);
}

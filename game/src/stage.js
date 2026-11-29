// Ember Clash — latar arena: langit senja, pegunungan, obor, dan tanah batu.
// Semua digambar dari bentuk kanvas; tidak ada gambar luar.

import { VIEW_W, VIEW_H, GROUND_Y } from './config.js';

function ridge(ctx, baseY, amp, color, seed) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, VIEW_H);
  ctx.lineTo(0, baseY);
  for (let x = 0; x <= VIEW_W; x += 80) {
    const wob = Math.sin((x + seed) * 0.011) * amp + Math.sin((x + seed) * 0.004) * amp * 1.6;
    ctx.lineTo(x, baseY - 40 - Math.abs(wob));
  }
  ctx.lineTo(VIEW_W, VIEW_H);
  ctx.closePath();
  ctx.fill();
}

export function drawStage(ctx, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  sky.addColorStop(0, '#160d2b');
  sky.addColorStop(0.45, '#3d1a24');
  sky.addColorStop(0.8, '#7a2d12');
  sky.addColorStop(1, '#a34d16');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, GROUND_Y + 4);

  // Cahaya matahari: lingkaran-lingkaran datar, bukan gradien radial,
  // supaya tangkapan layar PNG tetap kecil.
  ctx.fillStyle = 'rgba(255, 130, 40, 0.16)';
  ctx.beginPath();
  ctx.arc(1000, 190, 250, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 160, 60, 0.28)';
  ctx.beginPath();
  ctx.arc(1000, 190, 150, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 190, 90, 0.5)';
  ctx.beginPath();
  ctx.arc(1000, 190, 90, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd9a0';
  ctx.beginPath();
  ctx.arc(1000, 190, 52, 0, Math.PI * 2);
  ctx.fill();

  ridge(ctx, 470, 60, '#2a1740', 30);
  ridge(ctx, 540, 42, '#1d102e', 140);

  // Dua obor di tepi arena, apinya bergoyang.
  for (const tx of [150, 1130]) {
    ctx.fillStyle = '#4a2c14';
    ctx.fillRect(tx - 4, GROUND_Y - 96, 8, 96);
    ctx.fillStyle = '#6b4423';
    ctx.fillRect(tx - 9, GROUND_Y - 100, 18, 8);
    const fl = Math.sin(t * 0.35 + tx) * 4;
    ctx.fillStyle = '#ff8c1a';
    ctx.beginPath();
    ctx.moveTo(tx - 11, GROUND_Y - 100);
    ctx.quadraticCurveTo(tx + fl - 14, GROUND_Y - 138, tx + fl, GROUND_Y - 152);
    ctx.quadraticCurveTo(tx + fl + 14, GROUND_Y - 138, tx + 11, GROUND_Y - 100);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffd23e';
    ctx.beginPath();
    ctx.moveTo(tx - 5, GROUND_Y - 100);
    ctx.quadraticCurveTo(tx + fl * 0.5 - 6, GROUND_Y - 124, tx + fl * 0.5, GROUND_Y - 132);
    ctx.quadraticCurveTo(tx + fl * 0.5 + 6, GROUND_Y - 124, tx + 5, GROUND_Y - 100);
    ctx.closePath();
    ctx.fill();
  }

  // Tanah batu dengan nat dan retakan.
  const ground = ctx.createLinearGradient(0, GROUND_Y, 0, VIEW_H);
  ground.addColorStop(0, '#5d4632');
  ground.addColorStop(0.12, '#4a3826');
  ground.addColorStop(1, '#241a12');
  ctx.fillStyle = ground;
  ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.lineWidth = 2;
  for (let x = 40; x < VIEW_W; x += 120) {
    ctx.beginPath();
    ctx.moveTo(x, GROUND_Y + 4);
    ctx.lineTo(x - 14, VIEW_H);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y + 34);
  ctx.lineTo(VIEW_W, GROUND_Y + 34);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 150, 60, 0.25)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(640, GROUND_Y + 52, 150, 10, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Bara api melayang, posisinya fungsi deterministik dari waktu.
  for (let i = 0; i < 16; i++) {
    const ex = (i * 97 + t * 34) % VIEW_W;
    const ey = GROUND_Y - 20 - ((i * 53 + t * 66) % 280);
    const ea = 0.25 + 0.55 * Math.abs(Math.sin(t * 0.09 + i));
    ctx.fillStyle = `rgba(255, ${140 + (i % 3) * 30}, 40, ${ea.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(ex, ey, 2 + (i % 3), 0, Math.PI * 2);
    ctx.fill();
  }

  // Bayangan tepi atas dan bawah (gradien lurus, hemat ukuran PNG).
  const shadeTop = ctx.createLinearGradient(0, 0, 0, 120);
  shadeTop.addColorStop(0, 'rgba(0, 0, 0, 0.22)');
  shadeTop.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = shadeTop;
  ctx.fillRect(0, 0, VIEW_W, 120);
  const shadeBot = ctx.createLinearGradient(0, VIEW_H - 90, 0, VIEW_H);
  shadeBot.addColorStop(0, 'rgba(0, 0, 0, 0)');
  shadeBot.addColorStop(1, 'rgba(0, 0, 0, 0.25)');
  ctx.fillStyle = shadeBot;
  ctx.fillRect(0, VIEW_H - 90, VIEW_W, 90);
}

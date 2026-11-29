// Ember Clash — semua gambar: petarung, HUD, banner, dan partikel.
// Petarung digambar dari bentuk kanvas (bukan gambar luar) supaya siluet
// Kira dan Bram benar-benar berbeda: ramping + rambut api lawan besar +
// tanduk + pelindung bahu.

import { VIEW_W, VIEW_H, GROUND_Y, MAX_HP, MAX_METER } from './config.js';
import { moveStats, phaseOf, specialLabel } from './moves.js';
import { drawStage } from './stage.js';

function limb(ctx, x0, y0, x1, y1, w, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = w;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.stroke();
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawFighter(ctx, f, t) {
  const d = f.def;
  const H = d.height;
  const W = d.width;
  const dir = f.facing;

  // Bayangan di tanah, mengecil saat melompat.
  const airH = Math.max(0, GROUND_Y - f.y);
  ctx.fillStyle = `rgba(0, 0, 0, ${(0.35 - airH / 900).toFixed(2)})`;
  ctx.beginPath();
  ctx.ellipse(f.x, GROUND_Y + 8, W * 0.55, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(f.x, f.y);
  if (f.state === 'ko') ctx.rotate(dir * 1.45);
  else if (f.state === 'hit') ctx.rotate(-dir * 0.14);
  ctx.scale(dir, 1);

  // Aura jurus spesial.
  if (f.state === 'attack' && f.attack === 'special') {
    const pulse = 0.35 + 0.2 * Math.sin(t * 0.5);
    const aura = ctx.createRadialGradient(0, -H * 0.5, 8, 0, -H * 0.5, H * 0.85);
    aura.addColorStop(0, d.aura);
    aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.globalAlpha = pulse;
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, -H * 0.5, H * 0.85, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  const phase = f.state === 'attack' && f.attack
    ? phaseOf(moveStats(f.attack, d), f.attackT) : null;
  const dark = d.dark;
  const skin = d.skin;
  const cloth = d.cloth;

  // Kaki.
  if (f.state === 'attack' && f.attack === 'kick' && phase === 'active') {
    limb(ctx, 0, -H * 0.42, W * 1.05, -H * 0.46, 11, dark);
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.arc(W * 1.08, -H * 0.46, 8, 0, Math.PI * 2);
    ctx.fill();
    limb(ctx, 0, -H * 0.42, -W * 0.22, 0, 11, dark);
  } else if (!f.onGround) {
    limb(ctx, 0, -H * 0.42, W * 0.22, -H * 0.16, 11, dark);
    limb(ctx, 0, -H * 0.42, -W * 0.18, -H * 0.2, 11, dark);
  } else if (f.state === 'walk') {
    const swing = Math.sin(f.stateT * 0.4) * W * 0.22;
    limb(ctx, 0, -H * 0.42, swing, 0, 11, dark);
    limb(ctx, 0, -H * 0.42, -swing, 0, 11, dark);
  } else {
    limb(ctx, 0, -H * 0.42, W * 0.2, 0, 11, dark);
    limb(ctx, 0, -H * 0.42, -W * 0.2, 0, 11, dark);
  }

  // Badan.
  ctx.fillStyle = cloth;
  rr(ctx, -W * 0.32, -H * 0.78, W * 0.64, H * 0.4, 9);
  ctx.fill();
  ctx.fillStyle = d.color;
  ctx.fillRect(-W * 0.32, -H * 0.42, W * 0.64, H * 0.06);
  if (f.key === 'bram') {
    ctx.fillStyle = d.light;
    rr(ctx, -W * 0.26, -H * 0.74, W * 0.52, H * 0.2, 6);
    ctx.fill();
  } else {
    ctx.strokeStyle = d.light;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-W * 0.3, -H * 0.76);
    ctx.lineTo(W * 0.3, -H * 0.44);
    ctx.stroke();
  }

  // Pelindung bahu Bram.
  if (f.key === 'bram') {
    ctx.fillStyle = d.light;
    ctx.beginPath();
    ctx.arc(-W * 0.3, -H * 0.72, W * 0.2, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(W * 0.3, -H * 0.72, W * 0.2, Math.PI, Math.PI * 2);
    ctx.fill();
  }

  // Kepala.
  const hy = -H * 0.88;
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.arc(0, hy, H * 0.095, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(W * 0.1, hy - 2, 3.2, 0, Math.PI * 2);
  ctx.fill();
  if (f.key === 'kira') {
    const fl = Math.sin(t * 0.4 + f.x) * 3;
    ctx.fillStyle = d.color;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(i * H * 0.07 - H * 0.05, hy - H * 0.06);
      ctx.lineTo(i * H * 0.07 + fl * 0.4, hy - H * 0.2);
      ctx.lineTo(i * H * 0.07 + H * 0.05, hy - H * 0.06);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = '#fff3d6';
    ctx.fillRect(-H * 0.1, hy - H * 0.045, H * 0.2, H * 0.028);
    ctx.strokeStyle = '#fff3d6';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-H * 0.09, hy - H * 0.03);
    ctx.quadraticCurveTo(-H * 0.2, hy + H * 0.02 + Math.sin(t * 0.5) * 4, -H * 0.26, hy + H * 0.08);
    ctx.stroke();
  } else {
    // Tanduk Bram: tebal, menyamping ke luar, biru es.
    ctx.fillStyle = d.light;
    ctx.beginPath();
    ctx.moveTo(-H * 0.05, hy - H * 0.02);
    ctx.quadraticCurveTo(-H * 0.28, hy - H * 0.06, -H * 0.32, hy - H * 0.2);
    ctx.quadraticCurveTo(-H * 0.2, hy - H * 0.15, -H * 0.09, hy - H * 0.09);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(H * 0.05, hy - H * 0.02);
    ctx.quadraticCurveTo(H * 0.28, hy - H * 0.06, H * 0.32, hy - H * 0.2);
    ctx.quadraticCurveTo(H * 0.2, hy - H * 0.15, H * 0.09, hy - H * 0.09);
    ctx.closePath();
    ctx.fill();
  }

  // Lengan, mengikuti pose.
  const shY = -H * 0.7;
  if (f.state === 'attack' && f.attack === 'punch' && phase === 'active') {
    limb(ctx, 0, shY, W * 0.95, -H * 0.6, 10, skin);
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.arc(W * 0.98, -H * 0.6, 8, 0, Math.PI * 2);
    ctx.fill();
    limb(ctx, 0, shY, -W * 0.25, -H * 0.5, 10, skin);
  } else if (f.state === 'attack' && f.attack === 'special' && phase === 'active') {
    limb(ctx, 0, shY, W * 0.8, -H * 0.64, 10, skin);
    limb(ctx, 0, shY, W * 0.7, -H * 0.5, 10, skin);
    ctx.fillStyle = d.aura;
    ctx.beginPath();
    ctx.arc(W * 0.85, -H * 0.6, 12, 0, Math.PI * 2);
    ctx.fill();
  } else if (f.state === 'attack' && f.attack === 'kick' && phase === 'active') {
    limb(ctx, 0, shY, -W * 0.35, -H * 0.55, 10, skin);
    limb(ctx, 0, shY, -W * 0.3, -H * 0.68, 10, skin);
  } else if (f.state === 'block' || (f.state === 'hit' && f.blockedHit)) {
    limb(ctx, 0, shY, W * 0.42, -H * 0.55, 10, skin);
    limb(ctx, 0, shY, W * 0.42, -H * 0.74, 10, skin);
    ctx.strokeStyle = 'rgba(180, 225, 255, 0.85)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(W * 0.5, -H * 0.62, H * 0.2, -Math.PI * 0.45, Math.PI * 0.45);
    ctx.stroke();
  } else if (f.state === 'win') {
    limb(ctx, 0, shY, W * 0.15, -H * 1.06, 10, skin);
    limb(ctx, 0, shY, W * 0.35, -H * 0.5, 10, skin);
  } else if (f.state === 'hit') {
    limb(ctx, 0, shY, -W * 0.4, -H * 0.8, 10, skin);
    limb(ctx, 0, shY, -W * 0.35, -H * 0.5, 10, skin);
  } else {
    limb(ctx, 0, shY, W * 0.34, -H * 0.58, 10, skin);
    limb(ctx, 0, shY, W * 0.28, -H * 0.42, 10, skin);
  }
  ctx.restore();
}

function healthBar(ctx, x, y, w, h, f, shown, flip) {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
  rr(ctx, x - 3, y - 3, w + 6, h + 6, 6);
  ctx.fill();
  ctx.fillStyle = '#3a0d0d';
  ctx.fillRect(x, y, w, h);
  const gw = w * Math.max(0, shown) / MAX_HP;
  ctx.fillStyle = 'rgba(255, 220, 160, 0.85)';
  if (flip) ctx.fillRect(x + w - gw, y, gw, h);
  else ctx.fillRect(x, y, gw, h);
  const cw = w * Math.max(0, f.hp) / MAX_HP;
  ctx.fillStyle = f.def.color;
  if (flip) ctx.fillRect(x + w - cw, y, cw, h);
  else ctx.fillRect(x, y, cw, h);
}

function meterBar(ctx, x, y, w, h, f, flip, keyLabel, t) {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
  rr(ctx, x - 3, y - 3, w + 6, h + 6, 6);
  ctx.fill();
  ctx.fillStyle = '#12202e';
  ctx.fillRect(x, y, w, h);
  const mw = w * Math.max(0, f.meter) / MAX_METER;
  ctx.fillStyle = f.def.aura;
  if (flip) ctx.fillRect(x + w - mw, y, mw, h);
  else ctx.fillRect(x, y, mw, h);
  ctx.font = 'bold 13px Arial, sans-serif';
  ctx.fillStyle = '#e8ddc8';
  ctx.textAlign = flip ? 'right' : 'left';
  ctx.fillText('METER', flip ? x + w : x, y - 6);
  if (f.meter >= MAX_METER) {
    ctx.fillStyle = `rgba(255, 240, 180, ${(0.6 + 0.4 * Math.sin(t * 0.35)).toFixed(2)})`;
    ctx.font = 'bold 15px Arial, sans-serif';
    ctx.fillText(`${specialLabel(f.def)} SIAP [${keyLabel}]`, flip ? x + w : x, y + h + 20);
  }
}

function drawHud(ctx, game) {
  const p1 = game.p1;
  const p2 = game.p2;
  ctx.textAlign = 'left';
  ctx.font = 'bold 20px Arial, sans-serif';
  ctx.fillStyle = '#fff2d0';
  ctx.fillText(`P1 · ${p1.name}`, 40, 22);
  ctx.textAlign = 'right';
  ctx.fillText(`${p2.name} · P2`, 1240, 22);
  healthBar(ctx, 40, 28, 520, 24, p1, game.hudHp1, false);
  healthBar(ctx, 720, 28, 520, 24, p2, game.hudHp2, true);
  for (let i = 0; i < 2; i++) {
    ctx.fillStyle = i < p1.roundsWon ? '#ffb347' : 'rgba(255, 255, 255, 0.25)';
    ctx.beginPath();
    ctx.arc(52 + i * 26, 66, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = i < p2.roundsWon ? '#9fdcff' : 'rgba(255, 255, 255, 0.25)';
    ctx.beginPath();
    ctx.arc(1228 - i * 26, 66, 8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
  ctx.beginPath();
  ctx.arc(640, 42, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#fff2d0';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#fff2d0';
  ctx.font = 'bold 26px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(Math.max(0, Math.ceil(game.timer / 60))), 640, 51);
  ctx.font = 'bold 14px Arial, sans-serif';
  ctx.fillStyle = '#e8ddc8';
  ctx.fillText(`RONDE ${game.round} · ${game.mode === 'cpu' ? 'VS CPU' : '2 PEMAIN'}`, 640, 92);
  meterBar(ctx, 40, 694, 320, 12, p1, false, 'H', game.frame / 60);
  meterBar(ctx, 920, 694, 320, 12, p2, true, '/', game.frame / 60);
}

function drawBanner(ctx, b) {
  const k = Math.min(1, b.t / 12);
  const pop = 1 + 2.7 * Math.pow(k - 1, 3) + 1.7 * Math.pow(k - 1, 2);
  const scale = 0.55 + 0.45 * pop;
  const alpha = b.t > b.dur - 15 ? Math.max(0, (b.dur - b.t) / 15) : 1;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.textAlign = 'center';
  ctx.font = `900 ${Math.round(96 * scale)}px Arial, sans-serif`;
  ctx.lineWidth = 12;
  ctx.strokeStyle = '#1a0d05';
  ctx.strokeText(b.text, 640, 310);
  ctx.fillStyle = '#fff2d0';
  ctx.fillText(b.text, 640, 310);
  if (b.sub) {
    ctx.font = 'bold 28px Arial, sans-serif';
    ctx.lineWidth = 6;
    ctx.strokeText(b.sub, 640, 356);
    ctx.fillStyle = '#ffd9a0';
    ctx.fillText(b.sub, 640, 356);
  }
  ctx.restore();
}

function drawParticles(ctx, parts) {
  for (const p of parts) {
    const lifeK = Math.max(0, p.life / p.max);
    if (p.kind === 'spark') {
      ctx.strokeStyle = p.color;
      ctx.globalAlpha = lifeK;
      ctx.lineWidth = 3;
      for (let i = 0; i < 6; i++) {
        const a = p.seed + (i * Math.PI) / 3;
        const r0 = 4 + (1 - lifeK) * 16;
        const r1 = r0 + 14;
        ctx.beginPath();
        ctx.moveTo(p.x + Math.cos(a) * r0, p.y + Math.sin(a) * r0);
        ctx.lineTo(p.x + Math.cos(a) * r1, p.y + Math.sin(a) * r1);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    } else if (p.kind === 'ring') {
      ctx.strokeStyle = p.color;
      ctx.globalAlpha = lifeK;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(p.x, p.y, (1 - lifeK) * 90 + 10, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    } else {
      ctx.fillStyle = p.color;
      ctx.globalAlpha = lifeK;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * lifeK + 1, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }
}

function drawTitle(ctx, game, t) {
  ctx.fillStyle = 'rgba(10, 6, 16, 0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  const grad = ctx.createLinearGradient(0, 130, 0, 250);
  grad.addColorStop(0, '#ffb347');
  grad.addColorStop(0.5, '#ff7a1a');
  grad.addColorStop(1, '#e8491d');
  ctx.fillStyle = grad;
  ctx.font = '900 96px Arial, sans-serif';
  ctx.fillText('EMBER CLASH', 640, 220);
  ctx.fillStyle = '#cfe8ff';
  ctx.font = '28px Arial, sans-serif';
  ctx.fillText('Dua petarung. Satu arena. Api melawan es.', 640, 268);
  ctx.fillStyle = '#fff2d0';
  ctx.font = 'bold 30px Arial, sans-serif';
  ctx.fillText('1 — Lawan CPU      2 — Dua Pemain', 640, 360);
  ctx.font = '20px Arial, sans-serif';
  ctx.fillStyle = '#e8ddc8';
  ctx.fillText('P1: A/D gerak · W lompat · S blok · F pukul · G tendang · H spesial', 640, 430);
  ctx.fillText('P2: Panah gerak/lompat/blok · , pukul · . tendang · / spesial', 640, 462);
  ctx.fillText('M: suara on/off · P: jeda · R: tanding ulang', 640, 494);
  ctx.fillStyle = '#9fdcff';
  ctx.fillText('Best-of-3 · 60 detik per ronde · Meter penuh = jurus spesial', 640, 550);
}

function drawGameTitle(ctx) {
  ctx.textAlign = 'center';
  const grad = ctx.createLinearGradient(0, 90, 0, 160);
  grad.addColorStop(0, '#ffb347');
  grad.addColorStop(1, '#e8491d');
  ctx.fillStyle = grad;
  ctx.font = '900 64px Arial, sans-serif';
  ctx.lineWidth = 8;
  ctx.strokeStyle = 'rgba(26, 13, 5, 0.8)';
  ctx.strokeText('EMBER CLASH', 640, 150);
  ctx.fillText('EMBER CLASH', 640, 150);
}

export function renderGame(ctx, game, t) {
  ctx.save();
  if (game.shake > 0) {
    const s = game.shake;
    ctx.translate((Math.random() - 0.5) * s * 2, (Math.random() - 0.5) * s * 2);
  }
  drawStage(ctx, t);
  drawFighter(ctx, game.p2, t);
  drawFighter(ctx, game.p1, t);
  drawParticles(ctx, game.particles);
  if (game.phase !== 'title') drawHud(ctx, game);
  if (game.showTitle) drawGameTitle(ctx);
  if (game.banner) drawBanner(ctx, game.banner);
  if (game.phase === 'title') drawTitle(ctx, game, t);
  if (game.paused) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.fillStyle = '#fff2d0';
    ctx.font = '900 64px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('JEDA', 640, 360);
  }
  ctx.restore();
}

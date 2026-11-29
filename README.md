# Ember Clash — a two-player fighting game

[![Ember Clash](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/c/best-two-player-fighting-game-20261129-1200)
[![Rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/L200150013/best-two-player-fighting-game-20261129-1200/rank.svg)](https://make.fun/c/best-two-player-fighting-game-20261129-1200)
[![Reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/L200150013/best-two-player-fighting-game-20261129-1200/reward.svg)](https://make.fun/c/best-two-player-fighting-game-20261129-1200)

Ember Clash adalah game tarung dua pemain di satu layar dan satu keyboard.
Kira, petarung api yang ramping dan lincah, melawan Bram, petarung es yang
besar dan kuat, di arena senja yang diterangi obor. Tiap ronde berlangsung
60 detik; pemenang dua ronde memenangkan pertandingan (best-of-3).

## Cara main

Buka `game/index.html` di Chrome desktop, lalu tekan **1** untuk melawan
CPU atau **2** untuk dua pemain. Dekati lawan, pukul, tendang, dan isi meter
untuk melepas jurus spesial. Tahan blok saat lawan menyerang, lompat untuk
menghindar, dan baca kebiasaan lawan — tiap jurus punya ancang dan jeda
pulih yang berbeda, jadi serangan yang meleset bisa dihukum.

## Kontrol

| Aksi | Pemain 1 (Kira) | Pemain 2 (Bram) |
| --- | --- | --- |
| Gerak kiri / kanan | A / D | Panah kiri / kanan |
| Lompat | W | Panah atas |
| Blok (tahan) | S | Panah bawah |
| Pukul | F | , (koma) |
| Tendang | G | . (titik) |
| Jurus spesial | H | / (garis miring) |

Tombol lain: **M** suara on/off, **P** jeda saat bertarung, **R** tanding
ulang setelah pertandingan selesai, klik kanvas untuk mulai lawan CPU.

## Mode

- **Lawan CPU (tekan 1):** Bram dikendalikan komputer — ia mendekat,
  menyerang dalam jangkauan, menahan seranganmu, dan kadang lompat masuk.
- **Dua pemain (tekan 2):** Kira dan Bram sama-sama dikendalikan manusia
  di keyboard yang sama.

## Sistem

- **Dua petarung berbeda:** Kira cepat (gerak 4,6) tapi jangkauan pendek
  dan damage −10%; Bram lambat (gerak 3,2) tapi jangkauan +18% dan
  damage +20%. Siluet pun beda: Kira ramping dengan rambut api dan
  headband, Bram besar dengan tanduk dan pelindung bahu.
- **Jurus:** pukul (cepat, pendek, 6 dmg), tendang (lambat, panjang,
  10 dmg), spesial saat meter penuh (22 dmg, jangkauan 168px). Tiap jurus
  punya startup, active, dan recovery sendiri.
- **Blok:** menahan serangan hanya menerima chip 1 dmg dan menambah meter,
  tapi tidak bisa berjalan sambil memblok.
- **Meter:** terisi saat memberi dan menerima serangan; penuh berarti
  jurus spesial siap.
- **Feel:** hitstop 4–10 frame per bobot jurus, layar bergetar, percikan
  di titik kena, dan banner K.O. yang membesar perlahan.
- **Ronde:** timer 60 detik, best-of-3 dengan pip ronde di bawah bar nyawa.
  Waktu habis dimenangkan nyawa terbanyak; seri mengulang ronde.
- **Suara:** semua efek disintesis WebAudio (pukul, tendang, blok,
  spesial, K.O., bel, lompat) — tanpa file audio.

## Menjalankan offline

Game ini file statis tanpa build step dan tanpa request jaringan. Cara
termudah: dari folder `game/`, jalankan server statis apa pun lalu buka
`index.html`, atau buka langsung berkasnya di Chrome dengan akses file
diizinkan. Semua script, gambar, dan suara berasal dari dalam `game/`.

## Daftar file

- `game/index.html` — halaman game (kanvas 1280×720).
- `game/src/config.js` — angka tuning dan ciri kedua petarung.
- `game/src/moves.js` — tabel jurus (startup/active/recovery).
- `game/src/fighter.js` — state petarung: gerak, lompat, blok, serang.
- `game/src/combat.js` — penyelesaian serangan dan pemenang waktu habis.
- `game/src/ai.js` — pengendali CPU.
- `game/src/stage.js` — latar arena (langit, obor, tanah, bara api).
- `game/src/render.js` — gambar petarung, HUD, banner, dan partikel.
- `game/src/audio.js` — efek suara synth WebAudio.
- `game/src/shots.js` — staging empat adegan screenshot (`?shot=`).
- `game/src/game.js` — otak pertandingan (fase, ronde, timer, hitstop).
- `game/src/main.js` — bootstrap browser (keyboard, loop, mode foto).
- `main.ts` — menyalin `game/` + `screenshots/` ke output dan menulis
  `dossier.json` lewat `vendor/makefun-game.ts`.
- `screenshots/` — 4 tangkapan asli dari kode game di browser.
- `vendor/makefun-game.ts` — pustaka dossier dari kit (tidak diubah).

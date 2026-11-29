// Ember Clash — penyerahan entri: salin game/ dan screenshots/ ke direktori
// output, lalu tulis dossier.json lewat pustaka make.fun. Di luar grader,
// MAKEFUN_OUTPUT_DIR menggantikan /output.

import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';
import { cp, mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const caps: DossierCaps = { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, game_max_files: 993, game_max_bytes: 50331648, game_path_max_bytes: 1000 };

const here = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR || '/output';

async function copyTree(name: string) {
  await cp(join(here, name), join(out, name), { recursive: true });
}

async function main() {
  await mkdir(out, { recursive: true });
  await copyTree('game');
  await copyTree('screenshots');
  const bytes = buildDossier(out, caps);
  await writeFile(join(out, 'dossier.json'), bytes);
  console.log(`dossier written: ${bytes.length} bytes`);
}

main().catch((err: unknown) => {
  if (err instanceof DossierError) {
    console.error(`dossier error: ${err.message}`);
  } else {
    console.error(err);
  }
  process.exit(1);
});

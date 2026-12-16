// The Clockwork Conservatory — hand-in program (Node 22, standard library
// only). The repository root is this file's home; the game lives in game/
// as plain static files a desktop browser plays offline, and screenshots/
// holds four real renders of it. Running this program empties the output
// directory's contents (never the directory itself, which the grader
// mounts), copies game/ and screenshots/ across, and writes dossier.json
// with the kit's vendored buildDossier so the judge reads exactly what
// was handed in. Outside the grader, MAKEFUN_OUTPUT_DIR stands in for
// /output:  MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps, mirrored so a refusal here matches a refusal there:
// dossier text 160 KiB, at most 4 screenshots of 256 KiB, game/ at most
// 993 entries and 48 MiB with paths under 1000 bytes.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function emptyContents(dir: string): void {
  mkdirSync(dir, { recursive: true });
  for (const entry of readdirSync(dir)) {
    rmSync(join(dir, entry), { recursive: true, force: true });
  }
}

function copyTree(name: string): void {
  const from = join(repoRoot, name);
  if (!existsSync(from)) throw new Error(`${name}/ is missing beside main.ts`);
  cpSync(from, join(outputDir, name), { recursive: true });
}

// Deterministic by construction: the same repository always produces the
// same output bytes, so the grader's two runs agree byte for byte.
emptyContents(outputDir);
copyTree('game');
copyTree('screenshots');

try {
  const dossier = buildDossier(outputDir, caps);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  console.log(`handed in: game/ + screenshots/ + dossier.json (${dossier.length} bytes)`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`buildDossier refused this entry: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}

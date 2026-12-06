// The Lighthouse Keeper's Last Night — a make.fun program/v1 hand-in (Node 22,
// standard library only). It copies this repository's game/ and screenshots/
// beside it into /output and writes /output/dossier.json with the vendored
// make.fun library, so the gate can check the entry and the judge can read it.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps for this competition (from the kit's reference/gate.json):
// game/ at most 993 files and directories and 48 MiB in all, every path at most
// 1,000 bytes, index.html at most 1 MiB; screenshots/ at most 4 files, each at
// most 256 KiB; the dossier's text at most 160 KiB.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function fail(message: string): never {
  console.error(`main.ts: ${message}`);
  process.exit(1);
}

function checkTree(dir: string): string[] {
  const problems: string[] = [];
  const walk = (rel: string): void => {
    let entries;
    try {
      entries = readdirSync(join(dir, rel), { withFileTypes: true });
    } catch {
      problems.push(`${rel || '.'} cannot be read`);
      return;
    }
    for (const e of entries) {
      const path = rel === '' ? e.name : `${rel}/${e.name}`;
      const st = lstatSync(join(dir, path));
      if (!st.isFile() && !st.isDirectory()) problems.push(`${path} is not a plain file or directory`);
      if (Buffer.byteLength(path) > 1000) problems.push(`${path} is over 1,000 bytes`);
      if (e.isDirectory()) walk(path);
    }
  };
  walk('');
  return problems;
}

mkdirSync(out, { recursive: true });
if (!existsSync(join(here, 'game'))) fail('game/ is missing');
const gameProblems = checkTree(join(here, 'game'));
if (gameProblems.length > 0) fail(`game/ has problems:\n  ${gameProblems.slice(0, 10).join('\n  ')}`);
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
} catch (err) {
  if (err instanceof DossierError) {
    // Say plainly what the library refused, with the measured sizes.
    const shots = existsSync(join(out, 'screenshots'))
      ? readdirSync(join(out, 'screenshots'))
          .filter((n) => !n.startsWith('.'))
          .map((n) => `${n} (${readFileSync(join(out, 'screenshots', n)).length} bytes)`)
          .join(', ')
      : 'none';
    fail(`no dossier.json written: ${err.message} (screenshots: ${shots})`);
  }
  throw err;
}

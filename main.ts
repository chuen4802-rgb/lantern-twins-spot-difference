// Lantern Twins — hand-in program (Node 22, standard library only).
//
// The game itself is the static site in game/: plain HTML and ES modules that
// a desktop browser plays offline, with no network requests and no assets
// beyond the files in that folder. This program hands it in: it copies game/
// and screenshots/ from beside this file into the output directory (/output in
// the grader, or $MAKEFUN_OUTPUT_DIR when run locally) and writes
// dossier.json there with the vendored make.fun library, which summarises the
// entry for the judge and refuses anything over the scorer's caps.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// To play locally instead: node serve.ts, then open http://localhost:8080.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { lstatSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's own caps: only text_max_bytes shapes the dossier bytes; the
// rest refuse an entry the scorer would refuse anyway (more than 4 screenshots
// or one over 256 KiB, an oversized game/ tree or over-long paths).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  const shotCount = readdirSync(join(out, 'screenshots')).filter((n) => !n.startsWith('.')).length;
  console.log(`Lantern Twins handed in: game/ + ${shotCount} screenshots + dossier.json (${dossier.length} bytes) in ${out}`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  // buildDossier stops at its first refusal; list every problem we can see so
  // a local run shows the whole fix list at once, then fail the run.
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  for (const problem of visibleProblems(out, caps)) console.error(`  ${problem}`);
  process.exitCode = 1;
}

/** Plain-language list of cap violations in the copied output, for local runs. */
function visibleProblems(dir: string, caps: DossierCaps): string[] {
  const problems: string[] = [];
  const shotsDir = join(dir, 'screenshots');
  const shots = existsSync(shotsDir)
    ? readdirSync(shotsDir).filter((name) => !name.startsWith('.')).sort()
    : [];
  if (shots.length === 0) problems.push('screenshots/ holds no image (the first by name is the cover)');
  if (caps.screenshots && shots.length > caps.screenshots.max) {
    problems.push(`screenshots/ has ${shots.length} files (max ${caps.screenshots.max}): ${shots.join(', ')}`);
  }
  for (const name of shots) {
    const bytes = lstatSync(join(shotsDir, name)).size;
    if (caps.screenshots && bytes > caps.screenshots.max_bytes) {
      problems.push(`screenshots/${name} is ${bytes} bytes (max ${caps.screenshots.max_bytes})`);
    }
    if (!/\.(png|jpe?g)$/i.test(name)) {
      problems.push(`screenshots/${name} is not a PNG or JPEG by name`);
    }
  }
  const indexHtml = join(dir, 'game', 'index.html');
  if (!existsSync(indexHtml)) problems.push('game/index.html is missing (the page a browser opens)');
  return problems;
}

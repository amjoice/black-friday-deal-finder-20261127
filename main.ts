// Deal Lantern — entrypoint for make.fun's Black Friday deal finder bounty.
//
// The site itself lives in app/ as plain static files (HTML, CSS and ES
// modules, no build step, no network loads). This program hands the site
// in: it copies app/ and screenshots/ next to this file into the output
// directory and writes dossier.json there with the vendored make.fun
// library, so the dossier matches what the scorer rebuilds byte for byte.
//
// Run it the way the grader does (Node 22):
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output.
// Preview the site locally with: node serve.ts  (then open the printed URL)

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, 'app'), join(outputDir, 'app'), { recursive: true });

const shotsDir = join(outputDir, 'screenshots');
mkdirSync(shotsDir, { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), shotsDir, { recursive: true });
}

// Caps mirror the scorer's gate: dossier text budget, at most 4 screenshots
// of 256 KiB each, and the app/ file and byte ceilings.
const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(outputDir, 'dossier.json'), dossier);

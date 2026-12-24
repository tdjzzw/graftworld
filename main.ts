import { cpSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderHtml } from './scripts/build.mjs';
import { buildDossier } from './vendor/makefun-game.ts';

const root = fileURLToPath(new URL('.', import.meta.url));
const output = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');
const game = join(root, 'game');
const shots = join(root, 'screenshots');
const names = ['01-cover.jpg', '02-title.jpg', '03-win.jpg', '04-lose.jpg'];
const shotLimit = 256 * 1024;

if (readFileSync(join(game, 'index.html'), 'utf8') !== renderHtml()) {
  throw new Error('The standalone HTML is stale. Run scripts/build.mjs with Node 22.');
}
if (readdirSync(shots).sort().join('\n') !== names.join('\n')) {
  throw new Error('The four numbered GRAFTWORLD screenshots are required.');
}
for (const name of names) {
  if (statSync(join(shots, name)).size >= shotLimit) {
    throw new Error(`${name} must be smaller than 256 KiB.`);
  }
}

mkdirSync(output, { recursive: true });
cpSync(game, join(output, 'game'), { recursive: true });
cpSync(shots, join(output, 'screenshots'), { recursive: true });

const dossier = buildDossier(output, {
  text_max_bytes: 160 * 1024,
  screenshots: { max: names.length, max_bytes: shotLimit - 1 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
});
writeFileSync(join(output, 'dossier.json'), dossier);
console.log(`GRAFTWORLD: ${names.length} screenshots and a ${dossier.byteLength}-byte dossier in ${output}`);

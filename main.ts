// Blink & Spot: Twin Postcards — hand-in program for make.fun's
// "best spot the difference game" bounty. It copies the prebuilt game/ and
// screenshots/ folders from this repository into the output directory and
// writes the dossier the judge reads. It renders nothing and never writes
// into the repository, so both grader runs produce identical bytes.
import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoDir = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The exact caps the sealed scorer grades with, so the dossier written here
// is byte for byte the one the gate rebuilds from game/ and screenshots/.
const GATE_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
};

function copyTree(name: string): void {
  cpSync(join(repoDir, name), join(outDir, name), { recursive: true });
}

mkdirSync(outDir, { recursive: true });
copyTree('game');
copyTree('screenshots');
const dossier = buildDossier(outDir, GATE_CAPS);
writeFileSync(join(outDir, 'dossier.json'), dossier);
console.log(
  `Blink & Spot: Twin Postcards handed in: game/, screenshots/, dossier.json (${dossier.length} bytes)`,
);

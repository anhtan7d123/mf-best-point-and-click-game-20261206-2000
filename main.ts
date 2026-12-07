import fs from 'node:fs';
import path from 'node:path';
import { buildDossier } from './vendor/makefun-game.ts';

const ROOT = process.cwd();
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || '/output';

function copyDirSync(src: string, dest: string): void {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    if (entry.name.startsWith('.')) continue;
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDirSync(srcPath, destPath);
    } else if (entry.isFile()) {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

async function main(): Promise<void> {
  const gameSrc = path.join(ROOT, 'game');
  const shotsSrc = path.join(ROOT, 'screenshots');
  const gameDest = path.join(OUTPUT_DIR, 'game');
  const shotsDest = path.join(OUTPUT_DIR, 'screenshots');

  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  copyDirSync(gameSrc, gameDest);
  copyDirSync(shotsSrc, shotsDest);

  const dossier = buildDossier(OUTPUT_DIR, {
    text_max_bytes: 163840,
  });

  const dossierPath = path.join(OUTPUT_DIR, 'dossier.json');
  fs.writeFileSync(dossierPath, dossier);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

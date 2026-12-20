import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const distDir = path.join(rootDir, 'dist');
const targetDir = path.join(rootDir, 'android-tv', 'app', 'src', 'main', 'assets', 'www');

if (!fs.existsSync(path.join(distDir, 'index.html'))) {
  console.error('Missing dist/index.html. Run vite build first.');
  process.exit(1);
}

fs.rmSync(targetDir, { recursive: true, force: true });
fs.mkdirSync(targetDir, { recursive: true });
fs.cpSync(distDir, targetDir, { recursive: true });

if (!fs.existsSync(path.join(targetDir, 'index.html'))) {
  console.error('Sync failed: target index.html missing.');
  process.exit(1);
}

console.log(`Synced dist/ -> ${targetDir}`);

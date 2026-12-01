import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

if (process.env.BUILDPRO_SETUP_RUNNING === '1') {
  process.exit(0);
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const backendDir = path.join(rootDir, 'Backend');
const frontendDir = path.join(rootDir, 'Frontend');

const nodeBin = process.execPath;
const npmCli = process.env.npm_execpath;

function runNpm(args, cwd) {
  const env = { ...process.env, BUILDPRO_SETUP_RUNNING: '1' };
  if (npmCli && fs.existsSync(npmCli)) {
    execFileSync(nodeBin, [npmCli, ...args], { cwd, env, stdio: 'inherit' });
  } else {
    execFileSync('npm', args, { cwd, env, stdio: 'inherit', shell: true });
  }
}

console.log('[Setup] Installing Backend dependencies...');
runNpm(['install', '--no-audit', '--no-fund'], backendDir);

console.log('[Setup] Generating Prisma Client...');
execFileSync(
  nodeBin,
  ['./node_modules/prisma/build/index.js', 'generate', '--schema=./prisma/schema.prisma'],
  { cwd: backendDir, stdio: 'inherit' }
);

console.log('[Setup] Installing Frontend dependencies...');
runNpm(['install', '--include=dev', '--no-audit', '--no-fund'], frontendDir);

console.log('[Setup] Building Frontend production bundle...');
execFileSync(nodeBin, ['./node_modules/vite/bin/vite.js', 'build'], {
  cwd: frontendDir,
  stdio: 'inherit',
});

// Copy Frontend/dist/assets to ./assets and ./public/assets so IIS static file handler serves them directly
const distAssets = path.join(frontendDir, 'dist', 'assets');
const rootAssets = path.join(rootDir, 'assets');
const publicAssets = path.join(rootDir, 'public', 'assets');
if (fs.existsSync(distAssets)) {
  fs.rmSync(rootAssets, { recursive: true, force: true });
  fs.cpSync(distAssets, rootAssets, { recursive: true });
  fs.rmSync(publicAssets, { recursive: true, force: true });
  fs.cpSync(distAssets, publicAssets, { recursive: true });
  console.log('[Setup] Synced Frontend/dist/assets -> ./assets and ./public/assets for IIS.');
}

console.log('[Setup] Complete.');
